# Einhorn Absturz

Ein kleines Spiel fürs iPhone: Ein Einhorn rutscht über grüne Hügel. Drücken macht es schwer, Loslassen lässt es fliegen. Ist es schnell genug, zieht es einen Regenbogenschweif hinter sich her. Von Insel zu Insel, bis die Nacht es einholt.

Läuft im Browser, auch ohne Internet. Kein Konto, keine Werbung, keine Daten gehen irgendwohin.

## So geht es
- **Drücken**, wenn es bergab geht, **loslassen** vor dem Anstieg. Wer in der Luft drückt, stürzt ab und sollte bergab landen.
- Schnell genug: Der **Schweif** erscheint, solange er da ist, zählen alle Punkte doppelt.
- **Punkte:** 1 je Meter, 20 für einen guten Rutscher, 20 für eine Wolke, 100 für eine neue Insel.
- **Sechs Landschaften** am Start zum Aussuchen: Wiese, Kirschblüte, Strand, Herbst, Schnee, Zuckerland. Jede geht endlos weiter.
- **Acht Einhörner**, jedes mit eigener Mähne und eigenem Schweif. Zwei sind von Anfang an da, die anderen bekommt man für etwas, das man in einer Runde schafft.

## Aufs iPhone
In Safari öffnen, auf Teilen tippen, „Zum Home-Bildschirm“. Dann läuft es im Vollbild, und der Spielstand bleibt erhalten. In Safari allein löscht das iPhone ihn, wenn man sieben Tage nicht spielt. Der Spielstand auf dem Home-Bildschirm ist ein eigener.

## Befehle
| Befehl | Was |
|---|---|
| `npm test` | Tests |
| `npm run build` | baut `dist/` |
| `npm run bots` | Testspieler von „drückt nie“ bis „stark“, zeigt Zeit, Tempo, Schweif |
| `npm run look` | spielt das gebaute Spiel im Browser und macht Bilder in `shots/` (braucht Playwright) |
| `npm run lands` | ein Bild jeder Landschaft in `shots/` |
| `npm run pick` | tippt am Start alle Landschaften durch, in vier Größen |
| `npm run fast` | misst die Zeit je Bild und ob es ohne Netz startet |
| `node tools/tune.mjs '{"heavy":900}'` | probiert andere Werte fürs Fahrgefühl aus |

## Quellen
- Spielidee: Tiny Wings von Andreas Illiger (2011). Bilder, Texte, Ton und Code hier sind eigene.
- Anhaltspunkte für Hügelform und Kamera: [haqu/tiny-wings](https://github.com/haqu/tiny-wings) von Sergey Tikhonov (MIT), nur Werte nachgelesen.
- Musik: „Morgenstimmung“ von Edvard Grieg, frei fortgeführt, und „Guten Abend, gut’ Nacht“ von Johannes Brahms, beide gemeinfrei. Das Handy spielt sie selbst.
- Schrift: Grandstander (OFL).
