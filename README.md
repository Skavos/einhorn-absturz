# Einhorn Absturz

Ein kleines Spiel fürs iPhone: Ein Einhorn rutscht über grüne Hügel. Drücken macht es schwer, Loslassen lässt es fliegen. Ist es schnell genug, zieht es einen Regenbogenschweif hinter sich her. Der Ritt geht durch immer neue Landschaften und hört erst auf, wenn man auf das X tippt.

Läuft im Browser, auch ohne Internet. Kein Konto, keine Werbung, keine Daten gehen irgendwohin.

## So geht es
- **Drücken**, wenn es bergab geht, **loslassen** vor dem Anstieg. Wer in der Luft drückt, stürzt ab und sollte bergab landen.
- Schnell genug: Der **Schweif** erscheint, solange er da ist, zählen alle Punkte doppelt.
- **Punkte:** 1 je Meter, 20 für einen guten Flutscher, 20 für eine Wolke, 200 für die nächste Landschaft, 100 für einen Pegasus.
- **19 Landschaften**, die ineinander übergehen, etwa alle zwei Minuten eine andere. Acht muss man erst entdecken, vier sind selten: Vulkan, Wolkenland, Sternenland, Regenbogenland. Die erste Runde beginnt auf der Wiese, danach jede woanders.
- **50 Einhörner und ein Ferkel**. Zwölf sind von Anfang an da, die anderen schaltet man frei. Zu jeder Landschaft gehört eins.
- **Drei Legendäre** mit großen Flügeln: Morgenrot, Mondlicht und Nordlicht. Ganz selten fliegt eins am Himmel mit. Wer es im Flug berührt, hat es.
- **Am Wegrand** leben kleine Tiere, in jeder Landschaft andere: Schnecken, Hasen, Igel, Krebse, Pinguine. Sie erschrecken ein bisschen, wenn man vorbeisaust. Hier und da blüht eine Blumenwiese. Auf dem Bauernhof gibt es Matschpfützen, Schweine haben danach eine Weile braune Flecken.
- **Wetter:** Ab und zu regnet es kurz, danach steht ein Regenbogen über den Hügeln. Nachts fallen Sternschnuppen, ganz selten eine in Herzform.
- **Streicheln:** Am Anfang auf das Einhorn tippen, dann hüpft es vor Freude, Schweine grunzen. Wer sich nicht entscheiden kann, tippt bei den Einhörnern auf „Überrasch mich“.
- **Tag und Nacht** wechseln sich ab, beenden aber nichts. Wer die Seite schließt, reitet später weiter.

## Aufs iPhone
In Safari öffnen, auf Teilen tippen, „Zum Home-Bildschirm“. Dann läuft es im Vollbild, und der Spielstand bleibt erhalten. In Safari allein löscht das iPhone ihn, wenn man sieben Tage nicht spielt. Der Spielstand auf dem Home-Bildschirm ist ein eigener.

## Befehle
| Befehl | Was |
|---|---|
| `npm test` | Tests |
| `npm run build` | baut `dist/` |
| `npm run bots` | Testspieler von „drückt nie“ bis „stark“, zeigt Zeit, Tempo, Schweif |
| `npm run look` | spielt das gebaute Spiel im Browser und macht Bilder in `shots/` (braucht Playwright) |
| `npm run lands` | ein Bild jeder Landschaft in `shots/`, mit `-- border` die Übergänge |
| `npm run fast` | misst die Zeit je Bild und ob es ohne Netz startet |
| `node tools/firefox.mjs` | spielt in einem echten Firefox (Ordner mit firefox und geckodriver in `FOX`) |
| `node tools/tune.mjs '{"heavy":900}'` | probiert andere Werte fürs Fahrgefühl aus |

## Quellen
- Spielidee: Tiny Wings von Andreas Illiger (2011). Bilder, Texte, Ton und Code hier sind eigene.
- Anhaltspunkte für Hügelform und Kamera: [haqu/tiny-wings](https://github.com/haqu/tiny-wings) von Sergey Tikhonov (MIT), nur Werte nachgelesen.
- Musik: „Morgenstimmung“ von Edvard Grieg, frei fortgeführt, und „Guten Abend, gut’ Nacht“ von Johannes Brahms, beide gemeinfrei. Das Handy spielt sie selbst.
- Schrift: Grandstander (OFL).
