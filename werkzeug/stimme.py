#!/usr/bin/env python3
"""Baut Avokis Ansagen. Nur nötig, wenn sich Texte in der App ändern.

Avokis Stimme ist künstlich erzeugt: „Lea“ von vidIQ. Aufgenommen wird dort, das kostet Credits aus dem eigenen Abo.
Gebraucht werden Python mit numpy und das Programm ffmpeg.

1. Die App im Browser öffnen, in der Konsole copy(JSON.stringify(STIMME.alle())) eingeben, als alle.json speichern.
2. python3 werkzeug/stimme.py zeilen alle.json ORDNER
   schreibt alles, was neu aufgenommen werden muss, als ORDNER/00.json, 01.json … (höchstens 50 Zeilen je Paket).
   In eckigen Klammern steht, wie der Satz klingen soll. Mit --neu a,kniebeuge auch Dateien ohne geänderten Text.
3. Jedes Paket aufnehmen lassen: vidiq_voiceover_generate mit voiceId und scriptLines aus dem Paket.
   Die Aufnahme als ORDNER/00.mp3 speichern, die Zeiten der Zeilen als ORDNER/00.zeiten.json: [[Anfang, Dauer], …] in Sekunden.
4. Anhören. Misslungene Zeilen im Paket auf "" setzen und in einem weiteren Paket noch einmal aufnehmen.
5. python3 werkzeug/stimme.py packen alle.json ORDNER
   schneidet die Sätze heraus, macht sie gleich laut und schreibt stimme/*.mp3 und stimme/zeiten.js.

Soll sich alles ändern (zum Beispiel eine andere Stimme), vorher stimme/zeiten.js leeren bis auf „const STZ={v:3};“
mit einer höheren Zahl. Dann laden alle Handys die Dateien neu.
"""
import argparse, glob, json, os, re, subprocess, sys
import numpy as np

STIMME = '7eVMgwCnXydb3CikjV7a'  # Lea
SR, HUND, LUECKE = 44100, 441, 10  # Abtastrate, Werte je Hundertstel, Stille zwischen zwei Teilen in Hundertstel
ZIEL = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'stimme')

# ---------- Texte: Zahlen ausschreiben und sagen, wie es klingen soll
EIN = ['', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn']
ZEHN = ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig']


def zahl(n):
    if n >= 100: return (EIN[n // 100] if n // 100 > 1 else '') + 'hundert' + (zahl(n % 100) if n % 100 else '')
    if n < 20: return 'eins' if n == 1 else EIN[n]
    return (EIN[n % 10] + 'und' if n % 10 else '') + ZEHN[n // 10]


def sprech(t):
    t = re.sub(r'\b1 (Minute|Sekunde|Portion)\b', r'eine \1', t)
    t = re.sub(r'\d+', lambda m: zahl(int(m[0])), t)
    return t[0].upper() + t[1:]


def ruf(t): return re.sub(r'\.$', '!', t)


def zeile(datei, teil, text, gruppe=''):
    """Euphorisch bei Kraft und Ausdauer, fröhlich bei Dehnen, Gleichgewicht, Zahlen und Rezepten."""
    t, ruhig = sprech(text), gruppe in ('mob', 'bal')
    if datei == 'a': return ('[cheerfully] ' if teil == 'p0' or teil in ('h0', 'h1', 'h2', 'h3') else '[excited] ') + t
    if datei == 'l' and teil in ('lauf', 'schnell', 'zueg', 'sprint', 'gehG', 'warmS'): return '[excited] ' + ruf(t)
    if datei in ('w', 's', 'm', 'l') or datei[:2] in ('r_', 'k_'): return '[cheerfully] ' + t
    if datei == 'fa': return {'z': '[warmly] ', 'a2': '[happily] ', 'a3': '[happily] '}.get(teil, '[cheerfully] ' if teil in ('a4', 'a6', 'a7', 'a8', 'b1', 'b7') else '[excited] ') + t
    if datei == 'atem' and teil != 'a': return '[warmly] ' + t
    if teil == 'a': return '[excited] ' + ruf(t)
    if ruhig: return '[cheerfully] ' + t
    return '[enthusiastic] ' + ruf(t) if teil == 't' else '[excited] ' + t


def kern(t):
    # Derselbe Satz, auch wenn Betonung oder Satzzeichen anders sind
    return re.sub(r'[^a-zäöüß0-9]+', ' ', re.sub(r'\[[^\]]*\]', '', t).lower()).strip()


# ---------- Ton
def huelle(x, ms=10):
    h = SR * ms // 1000
    n = len(x) // h
    return np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1) + 1e-12)


def raender(x):
    e = huelle(x)
    i = np.where(20 * np.log10(e / np.percentile(e, 97)) > -36)[0]
    return x[max(0, int((i[0] * .01 - .05) * SR)):int(min(len(x), (i[-1] * .01 + .13) * SR))] if len(i) else x


def fertig(x):
    # gleiche Lautstärke für alle Sätze, Spitzen sanft begrenzt, Ränder weich, Länge auf ganze Hundertstel
    e = huelle(x, 20)
    x = x * (10 ** (-15 / 20) / np.sqrt((e[e > e.max() * .12] ** 2).mean()))
    a, k = np.abs(x), .72
    x = np.where(a > k, np.sign(x) * (k + (.97 - k) * np.tanh((a - k) / (.97 - k))), x)
    v, n = int(.02 * SR), int(.06 * SR)
    x[:v] *= np.linspace(0, 1, v) ** 2
    x[-n:] *= np.linspace(1, 0, n) ** 2
    return np.pad(x, (0, -len(x) % HUND))


def lies(f):
    p = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f, '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-'], capture_output=True, check=True)
    return np.frombuffer(p.stdout, np.float32)


# ---------- Was fehlt noch?
def stand(ziel, alle, neu=()):
    zf = os.path.join(ziel, 'zeiten.js')
    alt = open(zf, encoding='utf-8').read() if os.path.exists(zf) else ''
    da = dict(re.findall(r'"([a-z0-9_]+)":"([^"]+)"', alt))
    offen = [d for d, x in alle.items() if d in neu or da.get(d, '').split('|')[0] != x[0] or not os.path.exists(f'{ziel}/{d}.mp3')]
    return zf, int((re.search(r'v:(\d+)', alt) or [0, 1])[1]), da, offen


def zeilen(o, alle):
    offen, L = stand(o.ziel, alle, o.neu.split(','))[3], {}
    for d in offen:
        for k, t in alle[d][1]: L.setdefault(kern(sprech(t)), zeile(d, k, t, (alle[d] + [''])[2]))
    L = list(L.values())
    os.makedirs(o.ordner, exist_ok=True)
    n = len(glob.glob(o.ordner + '/[0-9][0-9].json'))
    for i in range(0, len(L), 50):
        json.dump({'voiceId': STIMME, 'scriptLines': L[i:i + 50]}, open(f'{o.ordner}/{n + i // 50:02}.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print(len(offen), 'Dateien,', len(L), 'Sätze,', sum(map(len, L)), 'Zeichen')


def packen(o, alle):
    zf, v, da, offen = stand(o.ziel, alle, o.neu.split(','))
    wo, ton = {}, {}
    for f in sorted(glob.glob(o.ordner + '/*.zeiten.json')):
        b = f[:-12]
        for z, (a, l) in zip(json.load(open(b + '.json', encoding='utf-8'))['scriptLines'], json.load(open(f))):
            if z: wo[kern(z)] = (b, a, l)  # die letzte Aufnahme zählt
    fehlt = {t for d in offen for _, t in alle[d][1] if kern(sprech(t)) not in wo}
    if fehlt: sys.exit(f'{len(fehlt)} Sätze sind noch nicht aufgenommen, zum Beispiel: ' + ' / '.join(sorted(fehlt)[:5]))

    def satz(t):
        b, a, l = wo[kern(sprech(t))]
        if b not in ton: ton[b] = lies(b + '.mp3')
        return fertig(raender(ton[b][int(a * SR):int((a + l) * SR)].copy()))
    os.makedirs(o.ziel, exist_ok=True)
    for d in offen:
        T = [satz(t) for _, t in alle[d][1]]
        roh = np.concatenate([y for x in T for y in (x, np.zeros(LUECKE * HUND))]).astype(np.float32).tobytes()
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-ar', '32000', '-c:a', 'libmp3lame', '-b:a', '56k', '-map_metadata', '-1', '-id3v2_version', '0', f'{o.ziel}/{d}.mp3'], input=roh, check=True)
        da[d] = alle[d][0] + '|' + ','.join(str(len(x) // HUND) for x in T)
    text = ',\n'.join(f'"{d}":"{da[d]}"' for d in alle)
    open(zf, 'w', encoding='utf-8').write(f'// Erzeugt von werkzeug/stimme.py: Prüfsumme der Texte und Länge jedes Satzes in Hundertstelsekunden\nconst STZ={{v:{v},\n{text}}};\n')
    print(len(offen), 'Dateien neu, zusammen', round(sum(os.path.getsize(f'{o.ziel}/{d}.mp3') for d in alle) / 1e6, 1), 'MB')


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('was', choices=['zeilen', 'packen'])
    p.add_argument('alle', help='alle.json aus der App')
    p.add_argument('ordner', help='Ordner für Pakete und Aufnahmen')
    p.add_argument('--neu', default='', help='diese Dateien auf jeden Fall, mit Komma getrennt')
    p.add_argument('--ziel', default=ZIEL)
    o = p.parse_args()
    (zeilen if o.was == 'zeilen' else packen)(o, json.load(open(o.alle, encoding='utf-8')))
