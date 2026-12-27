# Avoki

Deutsche Fitness-App mit der Avocado Avoki als Trainerin. Ein Mensch macht jede Übung vor, Avoki steht daneben, erklärt sie und bessert den häufigsten Fehler aus. Web-App, für jedes Alter und jeden Fitnessstand: Balance, Gehen, Laufen, Kraft, Calisthenics, HIIT, Athletik, Beweglichkeit und Essen. Training zu Hause, im Fitnessstudio oder gemischt.

Kein Konto, kein Server, keine Werbung, keine Auswertung. Alle Daten liegen im Browser des jeweiligen Geräts (`localStorage`, Schlüssel `avoki.v1`).

## Dateien

| Datei | Inhalt |
| --- | --- |
| `uebungen.js` | 148 Übungen mit Schritten, häufigem Fehler und Posen |
| `figur.js` | zeichnet und bewegt den Menschen (Frau oder Mann, ab 60 mit grauen Haaren) |
| `haltung.js` | falsche und richtige Haltung mit Tipp zum Ausbessern |
| `avoki.js` | Avoki: Posen, Sprechblasen, Trainerszene, Ausbessern |
| `stimme.js`, `stimme/` | Avokis Stimme: Texte der Ansagen, Aufnahmen (MP3) und wo jeder Satz in der Datei steht |
| `hilfe.js` | Avokis Gruß, Hilfe, kurze Erklärungen und Rundgang |
| `essen.js` | Rezepte mit Zutaten und Zubereitung |
| `lebensmittel.js` | Lebensmittel ohne Strichcode, andere Bewegung |
| `naehrwerte.js` | Große Lebensmittelliste (BLS) für die Suche, wird erst beim Suchen geladen |
| `plan.js` | Trainingsplan, Energie- und Eiweißbedarf, BMI, Etappen |
| `training.js` | Trainings-Player mit Zeit, Ansage und GPS |
| `tagebuch.js` | freiwilliges Essens-Tagebuch mit Suche, eigenen Produkten und Gerichten |
| `bilder.js` | Fotos zu Produkten und eigenen Gerichten, nur auf dem Gerät (IndexedDB) |
| `scan.js`, `scan/` | Strichcode-Leser, wird erst beim ersten Scan geladen |
| `supplemente.js` | freiwillige Seite zu Supplementen |
| `medis.js` | Medikamente mit Uhrzeit, Erinnerung über den Kalender |
| `fasten.js` | freiwilliges Intervallfasten: Systeme, eigene Zeiten, Begleitung, Erinnerung, Rückblick |
| `heute.js` | Startseite „Heute“ mit verschiebbaren Bereichen, Wasser und Schritte |
| `check.js` | Fitness-Check |
| `mass.js` | Wiegetag, Körpermaße und ihre Verläufe als Kurve |
| `fragen.js` | Fragen am Anfang, Profil ändern |
| `app.js` | Oberfläche, Speicher, Sicherung, Geschenk-Link |
| `sw.js` | Offline-Betrieb |

Die Skripte haben einen gemeinsamen Namensraum und keinen Build-Schritt. Zum Ausprobieren reicht ein einfacher Webserver im Ordner, zum Beispiel `python3 -m http.server`.

## Veröffentlichen

- Adresse: https://baluu0815.github.io/avoki/ (steht auch in `index.html` für das Vorschaubild `teilen.jpg` beim Teilen).
- Die Seite läuft über GitHub Pages direkt aus dem Zweig `main`. Jeder andere Webspace mit HTTPS geht auch (HTTPS ist nötig für Kamera, GPS und Offline-Betrieb).
- Nach jeder Änderung `VERSION` in `sw.js` erhöhen, sonst sehen Nutzer die alte Fassung. Neue Dateien dort in die Liste `D` eintragen.
- Geschenk-Link: `…/#fuer=Name&von=Name`

## Avokis Stimme

Die Ansagen sind Aufnahmen, eine MP3 je Übung, dazu Gruppen für Zeiten, Wiederholungen, Laufteile und das Fasten. Das Handy lädt nur, was die nächsten Trainings brauchen, und die Sätze zum Fasten, wenn es eingeschaltet ist. Die Texte stehen in `stimme.js`, `uebungen.js`, `training.js`, `check.js`, `essen.js` und `fasten.js`. `stimme/zeiten.js` merkt sich zu jeder Datei eine Prüfsumme der Texte: Ändert sich ein Text, spricht dort die Stimme des Handys, bis die Datei neu aufgenommen ist. Wie das geht, steht oben in `werkzeug/stimme.py`.

## Fachliche Grundlagen

Avoki ersetzt keine ärztliche Beratung. Angelehnt an: Bewegungsempfehlungen der WHO, Otago-Programm, FIFA 11+, S3-Leitlinie Adipositas, ESPEN-Leitlinie Ernährung im Alter, Tests der CDC (STEADI), Einbeinstand nach Springer 2007, Bauchumfang nach WHO und AOK, GLIM-Kriterien (ungewollter Gewichtsverlust), Formel von Mifflin und St Jeor, Deutsche Gesellschaft für Ernährung, Compendium of Physical Activities. Pause nach Krankheit: AOK, Barmer und Deutsche Herzstiftung. Intervallfasten: Auswertung von 99 Studien (BMJ 2025), Deutsche Gesellschaft für Ernährung, Bundeszentrum für Ernährung. Supplemente: Verbraucherzentrale, BfR, EFSA, IOC-Konsens 2018.

## Nährwerte

Quelle: Max Rubner-Institut (2025): Bundeslebensmittelschlüssel (BLS), Version 4.0. Karlsruhe. DOI 10.25826/Data20251217-134202-0. Die Daten sind frei nutzbar, die Quelle muss genannt werden.

- `naehrwerte.js`: Auswahl aus dem BLS (Doppeltes, Zusatzstoffe und Teilstücke für die Industrie fehlen), Namen vereinfacht, Portionen als Vorschlag ergänzt
- `lebensmittel.js` und `essen.js`: Werte aus dem BLS, gerundet. Der Schlüssel steht am Zeilenende. Zeilen ohne Schlüssel sind übliche Richtwerte, meist für Gerichte und Fertigprodukte

## Lizenzen fremder Teile

- Schrift Barlow: SIL Open Font License 1.1, siehe `fonts/OFL.txt`
- `barcode-detector` und `zxing-wasm`: siehe `scan/LICENSES.txt`
- Avokis Stimme ist künstlich erzeugt, mit [vidIQ](https://vidiq.com) (Stimme „Lea“). Die Aufnahmen in `stimme/` sind nur für Avoki gemacht
- Markenprodukte kommen beim Suchen und Scannen live von [Open Food Facts](https://world.openfoodfacts.org) (Open Database License)
