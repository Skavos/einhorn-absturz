# AGENTS.md – Einhorn Absturz

Kleines Spiel (PWA, GitHub Pages) für **eine** Spielerin mit iPhone, im Auftrag des Nutzers. Er selbst spielt mit Firefox auf Android, beides muss gleich gut gehen. Oberfläche deutsch, Code und Kommentare englisch.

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
- **Einhörner nicht ändern** (auf Wunsch „genau die alten“, nur mit vollerer Mähne): eckige Klötze, kleine Augen, nur Mähne und Schwanz weich, klein im Bild. Die Mähne wächst bis unten am Hals, auch im Flug, und bleibt genau so voll.
- **Schweine** (auf Wunsch, wichtig): `pig` in `unicorns.js`, mit Rüssel, Schlappohr und Ringelschwanz. Das erste ist von Anfang an da und bleibt genau so (auf Wunsch). Das **Ferkel** (`farm`, `pig.js`) ist ein richtiges Schwein ohne Horn und Mähne, wie die auf dem Bauernhof. Sein Schweif ringelt sich, mit Herzchen (`curl` in `trail.js`).
- **Drei Legendäre** (`legend`, `pegasus.js`, auf Wunsch): Einhörner mit großen Flügeln, stehen ganz hinten. Etwa alle 13 Minuten fliegt eins 14 Sekunden lang voraus, wer es berührt, hat es. Zuerst kommen die, die noch fehlen. Sie fliegen nicht besser als andere.
- **Kleine Tiere und Blumenwiesen** (`critters.js`, `bloom` in `meadow.js`, auf Wunsch „fein, nicht überladen“): höchstens ein Tier je 760 Einheiten, auf flachen Stellen, passend zur Landschaft (`LIVES`). Zwischen den Blumenwiesen steht dafür weniger.
- **Seltene Kleinigkeiten** (auf Wunsch, selten lassen): Regen von zwölf Sekunden an jedem zweiten Tag der Runde, nur in grünen Landschaften, danach ein Regenbogen, und nachts jede achtzehnte Sternschnuppe als Herz (`weather.js`). Matschpfützen nur auf dem Bauernhof, in jeder vierten Mulde, Flecken nur an Schweinen (`mud.js`). Alles nur Bild, die Fahrt merkt nichts davon.
- **Am Anfang:** Tippen auf das Tier streichelt es, Tippen daneben oder Halten reitet los. „Überrasch mich“ bei den Einhörnern nimmt ein anderes, das schon da ist, und zeigt es gleich.
- **Jedes Einhorn** hat eigene Farben für Mähne und Schweif (Test).
- **19 Landschaften** (`lands.js`) gehen ohne Unterbrechung ineinander über, **keine Inseln, kein Wasser** (auf Wunsch). Jede dauert etwa zwei Minuten, vier sind selten (`course.js`). Der Anfang wird nicht ausgesucht: zuerst die Wiese, danach zufällig und nie zweimal dieselbe hintereinander (`begin`). Jede mag eine Hügelform etwas mehr (`likes`) und schaltet ihr eigenes Einhorn frei (Test). Boden in Streifen, oben Gras, Sand, Schnee oder Zuckerguss, weich gezeichnete Pflanzen (`plants.js`), keine Klötze. Die Wiese ist saftig grün mit dicken Halmen.
- **Hügel** sind Kreisbögen: tiefe runde Schalen, Kuppeln, groß und verschieden hoch (`FIGURES` in `hills.js`), nie gleichmäßige Wellen.
- **Leicht und viel in der Luft** (auf Wunsch): Anfänger fliegen über die Hälfte der Zeit, der erste Sprung kommt nach zwei Sekunden. **Der Flug ist ein echter Bogen** (auf Wunsch): Ohne Finger geht es genauso hinunter wie hinauf (`fly` in `ride.js`, Test), der Finger holt es schnell herunter. Was die Luft und die Landung kosten, wird erst am Boden nach und nach abgezogen (`tired`). **Nichts ruckt** (auf Wunsch): keine winzigen Hopser (`clings`), die Kamera folgt weich (`lag`), Bildzeiten werden geglättet (`pace.js`). Hopser, Landungen und Bildzeiten prüfen Tests.
- **Die Runde endet nie von selbst**, nur mit dem X. Die Nacht kommt und geht und ändert nur das Bild.
- **Fortschritt:** 51 Tiere, zwölf offen. Ein neues galoppiert sofort durchs Bild, am Ende steht, welches als Nächstes kommt. „Neue Bestleistung“ steht einmal je Runde schon beim Reiten da.
- Wolken mit Gesicht kann man berühren, blasse Wolken sind Hintergrund.
- Nur flache Farben, keine Verläufe und Schatten.
- Eine Schrift: Grandstander. Eine gefüllte Hauptaktion je Seite. Tippziele ≥ 48 px. Texte kurz, keine Zeichen statt Wörtern.
- Wörter: Landschaft, Schweif, guter Flutscher, Wolke, Runde, Einhörner, Bestleistung.

## Programmieren mit Claude Code und Codex
- **Einstieg.** Zweig, lokale Änderungen, betroffene Aufrufer und Tests prüfen. Fremde Arbeit erhalten. Bei größeren Änderungen vorab knapp festlegen, woran Erfolg und ein möglicher Irrtum erkennbar sind.
- **Umsetzung.** Bestehende Muster nutzen. Die Ursache mit einer überschaubaren Änderung beheben, einschließlich Fehlerpfad. Umbauten und neue Abhängigkeiten nur mit konkretem Nutzen für die Aufgabe.
- **Gegenprobe.** Fehler möglichst vorab nachstellen. Sollwert unabhängig bestimmen, gezielt testen, dann die Projektprüfungen ausführen. Tests nie für ein grünes Ergebnis abschwächen. Abschließend den gesamten Diff auf Nebenwirkungen, fremde Dateien und vertrauliche Daten prüfen.
- **Früh hinweisen.** Bei erheblichen Risiken, widersprüchlichen Anforderungen oder fehlenden Belegen kurz Auswirkung und Empfehlung nennen. Bestehende Fehler von neuen trennen. Nur bei relevanten offenen Entscheidungen oder nötiger Freigabe nachfragen.
- **Kontext.** Nur relevante Ausschnitte laden. Nach zwei Fehlversuchen am selben Problem die Annahmen neu prüfen und bei Bedarf einen frischen Chat anbieten. Übergabe mit Ziel, Zweig und Commit, lokalen Änderungen, kleinstem Beispiel, Prüfstand und nächstem Schritt. Den Chat nie eigenmächtig leeren.
- **Beispiel.** Bei Änderungen an der Steuerung einen Druck beginnen, die App unterbrechen und zurückkehren. Nach dem Loslassen darf kein Druck hängen bleiben. Touch und Maus getrennt prüfen.

## Technik
- Reines JavaScript, Canvas, esbuild, keine weiteren Abhängigkeiten ohne Grund.
- `hills.js`, `course.js`, `ride.js`, `pegasus.js`, `unicorns.js`, `lands.js`, `store.js`, `tune.js`, `tones.js`, `weather.js`, `pace.js` sind reine Logik ohne Browser (Tests). 120 feste Schritte je Sekunde, gleiche Berührungen ergeben dieselbe Runde.
- Hügel werden in Stücken einmal gemalt und dann nur kopiert (`meadow.js`), in kleinen Schritten im Voraus. Weit draußen rückt das ganze Land unbemerkt zurück (`nearer`), sonst verlieren die Zahlen ihre Feinheit.
- **Musik** wird einmal fertig gerechnet (`tones.js`) und dann abgespielt, einzelne Töne im laufenden Spiel haben geknackt. **Klang** (auf Wunsch): leise, klar, entspannt. Nie zwei Stimmen mit derselben Melodie, sie kommt nur jede zweite Runde, Geräusche fallen sich nicht ins Wort (`still`, `SMALL` in `sound.js`).
- **iPhone:** Ton erst nach dem Loslassen des ersten Fingers, `touchstart` wird verhindert (Lupe, Zoom), Ränder über `env(safe-area-inset-*)`. Nichts darf nur in Chrome gehen.
- **Nie ändern:** `KEY` in `store.js`, die `id` der Einhörner und Landschaften. Felder nur ergänzen.
- Alle Spiele unter `skavos.github.io` teilen sich Speicher und Cache: nur Eigenes anfassen.

## Prüfen
- Vor jedem Commit `npm test` und `npm run build`, nach Änderungen am Aussehen `npm run look`, `npm run lands` und `npm run fast`, wenn möglich auch `node tools/firefox.mjs`.
- Nach Änderungen an `FEEL`, `RAINBOW` oder den Hügeln: `npm run bots`, Werte in `docs/ENTSCHEIDUNGEN.md` nachtragen.
