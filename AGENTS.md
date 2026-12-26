# AGENTS.md – Einhorn Absturz

Kleines Spiel (PWA, GitHub Pages) für **eine** Spielerin mit iPhone, im Auftrag des Nutzers. Oberfläche deutsch, Code und Kommentare englisch.

## Leitidee
**Drücken, loslassen, fliegen.** Süß, flüssig, sofort verstanden. Die Mechanik ist die von Tiny Wings und geht vor allem anderen.

## Zusammenarbeit
- **Vor jeder Änderung: lohnt sie sich?** Zweck, Risiko, Aufwand prüfen. Spricht etwas dagegen: kurz sagen, Empfehlung geben, Nutzer entscheiden lassen.
- Vorher `docs/ENTSCHEIDUNGEN.md` lesen: Verworfenes nicht wieder vorschlagen. Nichts ungefragt entfernen.
- **Aussehen** erst als Bild zeigen, wenn es mehr als eine Kleinigkeit ist.
- **Antworten:** deutsch, kurz, einfache Wörter. Immer sagen, was geprüft ist und was nicht (das echte iPhone meist nicht).
- **Git:** vor dem Anfangen und vor jedem Push `origin/main` zusammenführen, nie force-push. Ein Push auf `main` geht sofort online: nur mit Erlaubnis in diesem Chat. Commits deutsch: was und warum.
- **Öffentliches Repo:** nie Namen oder Persönliches in Code, Tests, Bildern oder Doku.
- **Doku mitziehen:** alten Satz ersetzen, keinen zweiten anhängen.

## Verbote
1. Keine Münzen, Tages-Serien, Werbung, Käufe, Mitteilungen, kein Schuldgefühl.
2. Keine Bilder, Namen oder Musik aus anderen Spielen.
3. Keine fremden Server, kein Tracking, CSP in `tools/build.mjs` nicht lockern.

## Aussehen
- **Einhörner nicht ändern** (auf Wunsch „genau die alten“, nur mit vollerer Mähne): eckige Klötze, kleine Augen, nur Mähne und Schwanz weich, klein im Bild. Die Mähne wächst bis unten am Hals, auch im Flug.
- **Jedes Einhorn** hat eigene Farben für Mähne und Schweif (Test).
- **Sechs Landschaften** (`lands.js`), am Start mit einem Tipp gewählt, fahren sich alle gleich. Boden in Streifen, oben Gras, Sand, Schnee oder Zuckerguss, weich gezeichnete Pflanzen (`plants.js`), keine Klötze. Die Wiese ist saftig grün mit dicken Halmen.
- **Hügel** sind Kreisbögen: tiefe runde Schalen, Kuppeln, verschieden groß (`FIGURES` in `hills.js`), nie gleichmäßige Wellen.
- **Leicht und viel in der Luft** (auf Wunsch): Anfänger fliegen über die Hälfte der Zeit (Test).
- Wolken mit Gesicht kann man berühren, blasse Wolken sind Hintergrund.
- Die Tageszeit zeigt den Vorsprung vor der Nacht. Nur flache Farben, keine Verläufe und Schatten.
- Eine Schrift: Grandstander. Eine gefüllte Hauptaktion je Seite. Tippziele ≥ 48 px. Texte kurz, keine Zeichen statt Wörtern.
- Wörter: Landschaft, Schweif, guter Rutscher, Insel, Wolke, Runde, Einhörner, Bestleistung.

## Technik
- Reines JavaScript, Canvas, esbuild, keine weiteren Abhängigkeiten ohne Grund.
- `hills.js`, `ride.js`, `unicorns.js`, `lands.js`, `store.js`, `tune.js` sind reine Logik ohne Browser (Tests). 120 feste Schritte je Sekunde, gleiche Berührungen ergeben dieselbe Runde.
- Hügel werden in Stücken einmal gemalt und dann nur kopiert (`meadow.js`), eines je Bild im Voraus.
- **iPhone:** Ton erst nach dem Loslassen des ersten Fingers, `touchstart` wird verhindert (Lupe, Zoom), Ränder über `env(safe-area-inset-*)`. Nichts darf nur in Chrome gehen.
- **Nie ändern:** `KEY` in `store.js`, die `id` der Einhörner und Landschaften. Felder nur ergänzen.
- Alle Spiele unter `skavos.github.io` teilen sich Speicher und Cache: nur Eigenes anfassen.

## Prüfen
- Vor jedem Commit `npm test` und `npm run build`, nach Änderungen am Aussehen `npm run look` und `npm run lands`.
- Nach Änderungen an `FEEL`, `RAINBOW` oder `NIGHT`: `npm run bots`, Werte in `docs/ENTSCHEIDUNGEN.md` nachtragen.
