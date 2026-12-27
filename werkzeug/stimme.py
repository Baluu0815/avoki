#!/usr/bin/env python3
"""Nimmt Avokis Ansagen auf. Nur nötig, wenn sich Texte in der App ändern.

1. Die App im Browser öffnen, in der Konsole copy(JSON.stringify(STIMME.alle())) eingeben, als alle.json speichern.
2. pip install sherpa-onnx numpy, dazu das Programm ffmpeg.
3. Zwei Modelle von github.com/k2-fsa/sherpa-onnx/releases/download/ in einen Ordner entpacken:
   tts-models/sherpa-onnx-supertonic-3-tts-int8-2026-05-11.tar.bz2 (spricht)
   asr-models/sherpa-onnx-nemo-canary-180m-flash-en-es-de-fr-int8.tar.bz2 (hört nach, ob alles verständlich ist)
4. python3 werkzeug/stimme.py alle.json MODELLORDNER

Aufgenommen werden nur Dateien, deren Text sich geändert hat. Mit --neu a,kniebeuge auch andere.
Das Skript schreibt stimme/*.mp3 und stimme/zeiten.js. Soll sich alles ändern (zum Beispiel eine andere Stimme),
vorher stimme/zeiten.js leeren bis auf „const STZ={v:2};“ mit einer höheren Zahl.
"""
import argparse, difflib, glob, json, os, re, subprocess, sys
from multiprocessing import get_context
import numpy as np

SR, HUND, LUECKE = 44100, 441, 10  # Abtastrate, Werte je Hundertstel, Stille zwischen zwei Teilen in Hundertstel
ZIEL = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'stimme')

# ---------- Texte: Zahlen ausschreiben, schwierige Wörter umschreiben
EIN = ['', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn']
ZEHN = ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig']


def zahl(n):
    if n >= 100: return (EIN[n // 100] if n // 100 > 1 else 'ein') + 'hundert' + (zahl(n % 100) if n % 100 else '')
    if n < 20: return 'eins' if n == 1 else EIN[n]
    return (EIN[n % 10] + 'und' if n % 10 else '') + ZEHN[n // 10]


def sprech(teil, t):
    t = re.sub(r'\b1 (Minute|Sekunde|Portion)\b', r'eine \1', t)
    t = re.sub(r'\d+', lambda m: zahl(int(m[0])), t)
    t = t[0].upper() + t[1:]
    # „Kniebeuge“ und „Vorbeuge“ spricht die Stimme falsch aus, die Mehrzahl und die Schreibweise mit Strich richtig
    if teil in ('a', 'n', 'l', 'r'): t = re.sub(r'(K|k)niebeuge\b|Vorbeuge\b', lambda m: m[0] + 'n', t)
    return re.sub(r'\bKniebeuge\b', 'Knie-Beuge', t)


def anders(t):
    # andere Schreibweise, falls ein zusammengesetztes Wort undeutlich wird
    for e in ('beuger', 'beuge', 'beugen', 'heben', 'stütz', 'curl'): t = re.sub(r'(?<=[a-zäöü])' + e + r'\b', '-' + e.capitalize(), t)
    return t


# So geschrieben spricht die Stimme diese Wörter richtig aus
SCHREIB = [('Burpee', 'Börpi'), ('Crunch', 'Krantsch'), ('Vierer', 'Fierer'), ('Vierfüß', 'Fierfüß'), ('Standwaage', 'Standwahge'), ('sauce', 'soße'), ('Sauce', 'Soße'), ('Prise', 'Priese'), ('Chiasamen', 'Tschiasamen'), ('Unterarm', 'Unter-Arm'), ('Oberarm', 'Ober-Arm'), ('backen', 'bakken'), ('Beincurl', 'Beinkörl')]
# So schreibt die Erkennung manche Wörter, auch wenn sie richtig gesprochen sind
EBEN = [(r'b[uiöe]r[ -]?p(hee|ee|hy|ye|ie|i|y|e)r?\b', 'burpi'), (r'\b(kranz|krantsch|krunsch|krunch|crunch|krantch|krant)\b', 'krunch'), ('quinoa', 'kinoa'), ('couscous', 'kuskus'), (r'\b(bein|ben|bain) ?-?(kurl|curl|körl|köll|kull|kurls|kur|kohl|coal|cole|kole)\b', 'beinkurl'), ('sauce', 'soße'), ('gerade', 'grade'), (r't?sch(ie|i|ja|j)a?r?samen', 'chiasamen'), ('peik', 'pike'), (r'curls?\b', 'kurl')]


def schreib(t):
    for a, b in SCHREIB: t = t.replace(a, b)
    return t


def laute(s):
    s = s.lower()
    for a, b in EBEN: s = re.sub(a, b, s)
    s = re.sub(r'\d+', lambda m: zahl(int(m[0])), s)
    for a, b in [('ß', 'ss'), ('ph', 'f'), ('th', 't'), ('dt', 't'), ('tz', 'z'), ('chs', 'x'), ('ck', 'k'), ('äu', 'eu'), ('oi', 'eu'), ('oy', 'eu'), ('ai', 'ei'), ('ey', 'ei'), ('ay', 'ei'), ('ie', 'i'), ('y', 'i'), ('ä', 'e'), ('é', 'e'), ('c', 'k'), ('kh', 'ch'), ('v', 'f'), ('qu', 'kw')]: s = s.replace(a, b)
    s = re.sub(r'(?<=[aeiouöü])h', '', s)
    return re.sub(r'(.)\1+', r'\1', re.sub(r'[^a-zöü]', '', s))


def gleich(a, b):
    a, b = laute(a), laute(b)
    return difflib.SequenceMatcher(None, a, b, autojunk=False).ratio() if a and b else 0


def fehlt(ziel, h):
    return [w for w in re.findall(r'[\wäöüß-]+', ziel) if len(w) > 2 and laute(w) not in laute(h)]


# ---------- Ton
def huelle(x, ms=10):
    h = SR * ms // 1000
    n = len(x) // h
    return np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1) + 1e-12)


def pegel(x):
    e = huelle(x)
    return 20 * np.log10(e / np.percentile(e, 97))


def pausen(x):
    leise, o, i = pegel(x) < -36, [], 0
    while i < len(leise):
        j = i
        while j < len(leise) and leise[j]: j += 1
        if j - i >= 6: o.append((i * .01, j * .01))
        i = max(j, i + 1)
    return o


def raender(x):
    i = np.where(pegel(x) > -36)[0]
    return x[max(0, int((i[0] * .01 - .05) * SR)):int(min(len(x), (i[-1] * .01 + .13) * SR))] if len(i) else x


def fertig(x):
    # gleiche Lautstärke für alle Stücke, Spitzen sanft begrenzt, Ränder weich, Länge auf ganze Hundertstel
    e = huelle(x, 20)
    x = x * (10 ** (-17.5 / 20) / np.sqrt((e[e > e.max() * .12] ** 2).mean()))
    a, k = np.abs(x), .72
    x = np.where(a > k, np.sign(x) * (k + (.97 - k) * np.tanh((a - k) / (.97 - k))), x)
    v, n = int(.02 * SR), int(.06 * SR)
    x[:v] *= np.linspace(0, 1, v) ** 2
    x[-n:] *= np.linspace(1, 0, n) ** 2
    return np.pad(x, (0, -len(x) % HUND))


# ---------- Ein Prozess: Stimme und Spracherkennung laden, Stücke aufnehmen
M = {}


def lade(ordner, sprecher):
    import sherpa_onnx as so
    def f(name): return glob.glob(os.path.join(ordner, '**', name), recursive=True)
    s = os.path.dirname(f('vector_estimator.int8.onnx')[0]) + '/'
    c = os.path.dirname([q for q in f('encoder.int8.onnx') if 'canary' in q][0]) + '/'
    M['tts'] = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(num_threads=1, supertonic=so.OfflineTtsSupertonicModelConfig(
        duration_predictor=s + 'duration_predictor.int8.onnx', text_encoder=s + 'text_encoder.int8.onnx', vector_estimator=s + 'vector_estimator.int8.onnx',
        vocoder=s + 'vocoder.int8.onnx', tts_json=s + 'tts.json', unicode_indexer=s + 'unicode_indexer.bin', voice_style=s + 'voice.bin'))))
    M['asr'] = so.OfflineRecognizer.from_nemo_canary(encoder=c + 'encoder.int8.onnx', decoder=c + 'decoder.int8.onnx', tokens=c + 'tokens.txt', src_lang='de', tgt_lang='de', num_threads=1)
    M['sid'], M['so'] = sprecher, so
    M['vor'] = sag('Jetzt machen wir gemeinsam die nächste Übung.')


def sag(t):
    g = M['so'].GenerationConfig()
    g.sid, g.num_steps, g.speed, g.extra['lang'] = M['sid'], 12, 1.0, 'de'
    return np.array(M['tts'].generate(t, g).samples, dtype=np.float32)


def hoer(x):
    n = len(x) * 16000 // SR
    X, Y = np.fft.rfft(x), np.zeros(n // 2 + 1, complex)
    m = min(len(X), len(Y))
    Y[:m] = X[:m]
    y, st, s = (np.fft.irfft(Y, n) * n / len(x)).astype(np.float32), np.zeros(4800, np.float32), M['asr'].create_stream()
    s.accept_waveform(16000, np.concatenate([st, y, st]))
    M['asr'].decode_stream(s)
    return s.result.text.strip()


def wert(x, ziel):
    # Kurze Stücke versteht die Erkennung nach einem ganzen Satz besser
    a = hoer(x)
    b = re.sub(r'^.*?übung(en)?\W*', '', hoer(np.concatenate([M['vor'], np.zeros(SR // 5, np.float32), x])), flags=re.I | re.S) if gleich(a, ziel) < .97 else ''
    return max((gleich(a, ziel), a), (gleich(b, ziel), b))


VOR, NACH = 'So geht es richtig.', 'Und jetzt geht es los.'


def nimm(t, versuch):
    # Kurzes klingt mitten im Satz am natürlichsten: davor und danach etwas sprechen lassen und an den Pausen herausschneiden
    if len(t) > 48 or versuch in (2, 4, 6): return raender(sag(t))
    v = len(VOR) + 1 if versuch in (1, 3, 5) else 0
    x = sag((VOR + ' ' if v else '') + t + ' ' + NACH)
    lang = len(x) / SR
    o = [p for p in pausen(x) if p[0] > .2 and p[1] < lang - .4]
    if not o: return None
    def bei(c): return min(o, key=lambda p: abs(sum(p) / 2 - c / (v + len(t) + 1 + len(NACH)) * (lang - .5) - .25) - min(.3, p[1] - p[0]))
    p, q = bei(v - .5) if v else (0, 0), bei(v + len(t) + .5)
    return raender(x[int(max(0, p[1] - .08) * SR):int((q[0] + min(.14, q[1] - q[0])) * SR)]) if p[1] < q[0] - .25 else None


def stueck(auf):
    datei, teil, text = auf
    ziel, best = sprech(teil, text), (-1, '', None)
    for v in range(8):
        x = nimm(schreib(anders(ziel) if v in (3, 6) else ziel), v)
        if x is None or not 6 < len(ziel) / max(len(x) / SR - .18, .05) < 26: continue
        g, h = wert(x, ziel)
        f = fehlt(ziel, h)
        if g - .03 * len(f) > best[0]: best = (g - .03 * len(f), h, x)
        if g >= .95 and not f: break
    return datei, teil, text, best


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('texte')
    p.add_argument('modelle')
    p.add_argument('--sprecher', type=int, default=4)
    p.add_argument('--prozesse', type=int, default=max(1, (os.cpu_count() or 2) - 1))
    p.add_argument('--neu', default='', help='diese Dateien auf jeden Fall, mit Komma getrennt')
    p.add_argument('--ziel', default=ZIEL)
    o = p.parse_args()
    alle, zf = json.load(open(o.texte, encoding='utf-8')), os.path.join(o.ziel, 'zeiten.js')
    os.makedirs(o.ziel, exist_ok=True)
    alt = open(zf, encoding='utf-8').read() if os.path.exists(zf) else ''
    v, da = int((re.search(r'v:(\d+)', alt) or [0, 1])[1]), dict(re.findall(r'"([a-z0-9_]+)":"([^"]+)"', alt))
    neu = [d for d, (h, _) in alle.items() if d in o.neu.split(',') or da.get(d, '').split('|')[0] != h or not os.path.exists(f'{o.ziel}/{d}.mp3')]
    auf, roh = sorted(((d, k, t) for d in neu for k, t in alle[d][1]), key=lambda x: -len(x[2])), {}
    print(len(neu), 'Dateien,', len(auf), 'Stücke')
    if auf:
        with get_context('spawn').Pool(o.prozesse, lade, (o.modelle, o.sprecher)) as pool:
            for n, (d, k, t, (g, h, x)) in enumerate(pool.imap_unordered(stueck, auf), 1):
                if x is None: sys.exit(f'Keine Aufnahme für {d} {k}: {t}')
                roh[d, k] = fertig(x)
                if g < .93: print(f'  bitte anhören: {d} {k} „{t}“, verstanden: „{h}“ ({g:.2f})')
                if n % 50 == 0: print(' ', n, 'von', len(auf), flush=True)
    for d in neu:
        T = [roh[d, k] for k, _ in alle[d][1]]
        ton = np.concatenate([y for x in T for y in (x, np.zeros(LUECKE * HUND))]).astype(np.float32).tobytes()
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '40k', '-map_metadata', '-1', '-id3v2_version', '0', f'{o.ziel}/{d}.mp3'], input=ton, check=True)
        da[d] = alle[d][0] + '|' + ','.join(str(len(x) // HUND) for x in T)
    zeilen = ',\n'.join(f'"{d}":"{da[d]}"' for d in alle)
    open(zf, 'w', encoding='utf-8').write(f'// Erzeugt von werkzeug/stimme.py: Prüfsumme der Texte und Länge jedes Satzes in Hundertstelsekunden\nconst STZ={{v:{v},\n{zeilen}}};\n')
    print('fertig', round(sum(os.path.getsize(f'{o.ziel}/{d}.mp3') for d in alle) / 1e6, 1), 'MB')


if __name__ == '__main__':
    main()
