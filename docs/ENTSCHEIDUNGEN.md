# Entscheidungen

| Was | Warum |
|---|---|
| Mechanik wie Tiny Wings, mit Einhorn | Wunsch. Ein Einhornspiel mit genau dieser Steuerung war nicht zu finden (Suche im Dezember 2026, auch in den 317 Spielen von js13kGames 2026). Am nächsten kommt „Sternenschweif, Magischer Einhornflug“ (2014), es hat aber feste Level. |
| Keine Münzen | Wunsch |
| Schweif kommt durch Schwung, nicht nach drei guten Flutschern | So hat der Nutzer es beschrieben. Im Vorbild löst eine Reihe von drei das „Fieber“ mit doppelten Punkten aus. Schwung ist Tempo und Höhe zusammen (`swing`). Nach Tempo allein flackerte der Schweif, weil es oben auf hohen Hügeln kurz langsam wird. |
| Einhorn aus Klötzen, Mähne und Schweif weich | Wunsch. Verworfen: rundes Einhorn mit großen Augen („Glubschaugen“), Mähne aus Klötzen, Mähne aus einzelnen Zacken, Einhorn aus kleinen Pixeln mit großem Kopf, das alte mit kürzerem Körper (Kopf wirkte zu groß). „Genau die alten“ bleiben, nur die Mähne ist auf Wunsch voller: Im Flug hob sie sich vom Hals ab, und der sah kahl aus. Noch buschiger war zu groß und ist verworfen. |
| 50 Einhörner und ein Ferkel, zwölf offen | Wunsch: „ganz viele“, etwas freischalten, Gefühl von Fortschritt. Aufgaben gelten für das, was man beim Spielen ohnehin tut. |
| Zwei Schweine mit Horn, dazu ein Bauernhof mit Schweinen | Wunsch. Runder Bauch, Rüssel, Schlappohr und Ringelschwanz, sonst gebaut wie die Einhörner. |
| Ferkel als eigenes Tier, ohne Horn und Mähne | Wunsch: ein richtiges Schwein wie auf dem Bauernhof, das alte Schwein bleibt daneben unverändert. Der Schweif ist ein Ringelschwanz aus Schleifen mit Herzchen. |
| Drei Legendäre, die man am Himmel berührt | Wunsch: Pegasus als Einhorn, „ganz selten“. Kein Glück beim Freischalten und keine Aufgabe, sondern ein seltener Moment. Mit Testspielern gemessen: Wer nie drückt, berührt keins, Anfänger 71 von 100, Geübte 91. Ein größerer Treffbereich war zu leicht (Anfänger 97). Ob im Abschnitt eins kommt, steht mit der Nummer der Runde fest. |
| Kleine Tiere, Blumenwiesen, Blütenblätter | Wunsch: mehr Liebe zum Detail, aber fein und nicht überladen. Darum höchstens ein Tier auf 760 Einheiten und zwischen den Blumenwiesen weniger Blumen als vorher. Die Tiere reagieren nur, sie bringen keine Punkte. |
| Regen mit Regenbogen, Sternschnuppen, Matschpfützen, Streicheln am Anfang, „Überrasch mich“ | Fünf Vorschläge, alle gewünscht. Sie bleiben selten, damit es nicht überladen wirkt: ein Schauer etwa alle zehn Minuten, ein Herz am Himmel ähnlich oft, eine Pfütze auf dem Bauernhof etwa alle zwölf Sekunden (gemessen). Regen macht kein Geräusch, die Musik soll ruhig bleiben. Wo und wann, steht mit der Nummer der Runde fest. „Überrasch mich“ schließt die Liste und zeigt das Tier am Anfang, statt in der langen Liste zu springen. |
| Blumen und Bäume weich gezeichnet | Wunsch: keine Blumen aus Klötzen |
| Jedes Einhorn mit eigener Schweiffarbe | Wunsch |
| Hügel aus Kreisbögen, sieben Figuren (`FIGURES`) | Wunsch: tiefer, kugeliger, ausgeschwungen, nicht alle gleich groß. Verworfen: gleichmäßige Kosinus-Wellen, die sahen langweilig aus. |
| 19 Landschaften, die beim Reiten wechseln wie Biome in Minecraft | Wunsch: viele, passend zu den Einhörnern, nicht zu oft ein Wechsel, manche seltener. Etwa zwei Minuten je Landschaft, 22 % sind seltene, keine kommt innerhalb der nächsten sieben wieder. |
| Am Anfang wird keine Landschaft ausgesucht | Wunsch. Zuerst immer die Wiese, danach zufällig eine, die man schon kennt, nie zweimal dieselbe hintereinander. Als zweite kommt eine, die man noch nicht kennt. Verworfen: Auswahl am Start. |
| Keine Inseln, kein Wasser | Wunsch: Die Unterbrechung in der Mitte hat gestört. |
| Die Runde endet nur mit dem X | Wunsch. Die Nacht beendet nichts mehr. Eine Runde wartet, wenn man die Seite schließt. |
| Flug als echter Bogen | Wunsch: Wenn man nichts macht, soll es so hinuntergehen, wie es hinaufgeflogen ist. Verworfen: eine Schwerkraft, die beim Sinken bis zum Fünffachen wächst. Die kam auf den Wunsch „von oben dauert es zu lang“, fiel aber wie ein Stein. Jetzt zieht es in der Luft überall gleich und stärker als am Boden (`fly`), und der Finger wirkt in der Luft fast doppelt (`dive`). So dauert es trotzdem nicht länger. |
| Viel fliegen, wenig Strafe | Wunsch nach dem ersten Spielen: „fliegt zu wenig“, „nicht so schwierig“. Wenig Schwerkraft beim Steigen, zu spätes Loslassen kostet kaum etwas (`late`), eine schlechte Landung lässt mindestens 62 % Tempo (`keep`, vorher 55). |
| Glatter fahren, ohne die Mechanik zu ändern | Wunsch: „ein bisschen smoother“, „satisfying“, aber nicht viel ändern. Gemessen waren drei Ursachen. Etwa jeder zehnte Sprung war ein Hopser unter 0,12 Sekunden, fast immer mit gedrücktem Finger: Jetzt bleibt das Tier am Boden, wenn es gleich wieder aufkäme (`clings`), übrig ist etwa jeder hundertste. Eine Landung nahm das Tempo auf einen Schlag: Jetzt geht es nach und nach ab (`tired`, `most`), der stärkste Ruck beim Bremsen ist auf weniger als ein Drittel gesunken. Browser runden die Zeit zwischen zwei Bildern auf ganze Millisekunden: Das wird ausgeglichen (`pace.js`). Dazu folgt die Kamera ein wenig weich (`lag` in `view.js`). Weite, Tempo und Punkte sind fast gleich geblieben. |
| „Neue Bestleistung“ schon während der Runde | Die Runde endet nie von selbst, darum sah man es bisher erst nach dem X. Einmal je Runde, mit Sternen und dem Klang einer neuen Landschaft. |
| Am Ende schläft es ein, „Gute Nacht“ | Nichts wird bestraft. |
| Quer und hochkant | Ein iPhone lässt sich von einer Webseite nicht drehen, und viele haben die Drehsperre an. |
| Leise, wenige Töne | Wunsch: weniger nervig, nicht so laut, nicht überladen, „clean, entspannt, süß“. Gemessen an 90 Sekunden Spiel: 8 dB leiser, 32 statt 174 Klänge durch das Spielen, drei statt sechs Töne je Takt in der Begleitung, Höhen fast weg. Die Melodie macht jede zweite Runde Pause. Vorher spielten Harfe, Spieluhr und Glitzern dieselbe Melodie gleichzeitig. |
| Ton über Web Audio, Art „ambient“ | Eigene Musik läuft weiter, der Stummschalter gilt. Die Musik wird vorher fertig gerechnet: Einzeln gestartete Töne haben in Firefox etwa neunmal je Sekunde geknackt, jetzt ist in der Aufnahme kein Knacken mehr zu finden. |

## Werte des Fahrgefühls
Mit Testspielern gemessen (`node tools/tune.mjs '{}'`, mittlerer Wert über drei Minuten), in Klammern die Fassung davor, ohne `clings` und mit harten Landungen:

| | Weite eines Sprungs | von oben nach unten | Winkel beim Aufkommen | in der Luft | Schweif |
|---|---|---|---|---|---|
| Anfänger | 676 (676) | 0,65 Sek. (0,63) | 65 Grad (67) | 56 % (54) | 36 % der Zeit (34) |
| Geübt | 960 (922) | 0,61 Sek. (0,61) | 65 Grad (66) | 69 % (69) | 75 % der Zeit (79) |

Der erste Sprung kommt nach 1,8 Sekunden (1,8).

Die Testspieler sehen nur, was ein Mensch sieht, und reagieren verspätet. Echte Menschen sind damit nicht gemessen.
