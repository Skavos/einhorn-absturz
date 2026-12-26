# Entscheidungen

| Was | Warum |
|---|---|
| Mechanik wie Tiny Wings, mit Einhorn | Wunsch. Ein Einhornspiel mit genau dieser Steuerung war nicht zu finden (Suche im Dezember 2026, auch in den 317 Spielen von js13kGames 2026). Am nächsten kommt „Sternenschweif, Magischer Einhornflug“ (2014), es hat aber feste Level. |
| Keine Münzen | Wunsch |
| Schweif kommt durch Schwung, nicht nach drei guten Rutschern | So hat der Nutzer es beschrieben. Im Vorbild löst eine Reihe von drei das „Fieber“ mit doppelten Punkten aus. Schwung ist Tempo und Höhe zusammen (`swing`). Nach Tempo allein flackerte der Schweif, weil es oben auf hohen Hügeln kurz langsam wird. |
| Einhorn aus Klötzen, Mähne und Schweif weich | Wunsch. Verworfen: rundes Einhorn mit großen Augen („Glubschaugen“), Mähne aus Klötzen, Mähne aus einzelnen Zacken, Einhorn aus kleinen Pixeln mit großem Kopf, das alte mit kürzerem Körper (Kopf wirkte zu groß). „Genau die alten“ bleiben, nur die Mähne ist auf Wunsch voller: Im Flug hob sie sich vom Hals ab, und der sah kahl aus. Noch buschiger war zu groß und ist verworfen. |
| 50 Einhörner und ein Ferkel, zwölf offen | Wunsch: „ganz viele“, etwas freischalten, Gefühl von Fortschritt. Aufgaben gelten für das, was man beim Spielen ohnehin tut. |
| Zwei Schweine mit Horn, dazu ein Bauernhof mit Schweinen | Wunsch. Runder Bauch, Rüssel, Schlappohr und Ringelschwanz, sonst gebaut wie die Einhörner. |
| Ferkel als eigenes Tier, ohne Horn und Mähne | Wunsch: ein richtiges Schwein wie auf dem Bauernhof, das alte Schwein bleibt daneben unverändert. Der Schweif ist ein Ringelschwanz aus Schleifen mit Herzchen. |
| Drei Legendäre, die man am Himmel berührt | Wunsch: Pegasus als Einhorn, „ganz selten“. Kein Glück beim Freischalten und keine Aufgabe, sondern ein seltener Moment. Mit Testspielern gemessen: Wer nie drückt, berührt 3 von 100, Anfänger 78, Geübte 91. Ein größerer Treffbereich war zu leicht (Anfänger 97). Ob im Abschnitt eins kommt, steht mit der Nummer der Runde fest. |
| Kleine Tiere, Blumenwiesen, Blütenblätter | Wunsch: mehr Liebe zum Detail, aber fein und nicht überladen. Darum höchstens ein Tier auf 760 Einheiten und zwischen den Blumenwiesen weniger Blumen als vorher. Die Tiere reagieren nur, sie bringen keine Punkte. |
| Blumen und Bäume weich gezeichnet | Wunsch: keine Blumen aus Klötzen |
| Jedes Einhorn mit eigener Schweiffarbe | Wunsch |
| Hügel aus Kreisbögen, sieben Figuren (`FIGURES`) | Wunsch: tiefer, kugeliger, ausgeschwungen, nicht alle gleich groß. Verworfen: gleichmäßige Kosinus-Wellen, die sahen langweilig aus. |
| 19 Landschaften, die beim Reiten wechseln wie Biome in Minecraft | Wunsch: viele, passend zu den Einhörnern, nicht zu oft ein Wechsel, manche seltener. Etwa zwei Minuten je Landschaft, 22 % sind seltene, keine kommt innerhalb der nächsten sieben wieder. |
| Am Anfang wird keine Landschaft ausgesucht | Wunsch. Zuerst immer die Wiese, danach zufällig eine, die man schon kennt, nie zweimal dieselbe hintereinander. Als zweite kommt eine, die man noch nicht kennt. Verworfen: Auswahl am Start. |
| Keine Inseln, kein Wasser | Wunsch: Die Unterbrechung in der Mitte hat gestört. |
| Die Runde endet nur mit dem X | Wunsch. Die Nacht beendet nichts mehr. Eine Runde wartet, wenn man die Seite schließt. |
| Größere Hügel, schneller und steiler herunter | Wunsch: Die Sprünge waren lang genug, aber von oben hinunter dauerte es zu lang. Die Schwerkraft wächst erst, wenn es sinkt (`sink`), so bleibt die Weite. |
| Viel fliegen, wenig Strafe | Wunsch nach dem ersten Spielen: „fliegt zu wenig“, „nicht so schwierig“. Wenig Schwerkraft beim Steigen, zu spätes Loslassen kostet kaum etwas (`late`), eine schlechte Landung lässt mindestens 55 % Tempo (`keep`). |
| Am Ende schläft es ein, „Gute Nacht“ | Nichts wird bestraft. |
| Quer und hochkant | Ein iPhone lässt sich von einer Webseite nicht drehen, und viele haben die Drehsperre an. |
| Ton über Web Audio, Art „ambient“ | Eigene Musik läuft weiter, der Stummschalter gilt. Die Musik wird vorher fertig gerechnet: Einzeln gestartete Töne haben in Firefox etwa neunmal je Sekunde geknackt, jetzt ist in der Aufnahme kein Knacken mehr zu finden. |

## Werte des Fahrgefühls
Mit Testspielern gemessen (`node tools/tune.mjs '{}'`, mittlerer Wert über drei Minuten), in Klammern die Fassung mit Inseln davor:

| | Weite eines Sprungs | von oben nach unten | Winkel beim Aufkommen | in der Luft | Schweif |
|---|---|---|---|---|---|
| Anfänger | 658 (724) | 0,60 Sek. (0,89) | 73 Grad (64) | 59 % | 41 % der Zeit (40) |
| Geübt | 858 (788) | 0,58 Sek. (0,78) | 72 Grad (64) | 68 % | 70 % der Zeit (75) |

Der erste Sprung kommt nach 1,9 Sekunden (2,7).

Die Testspieler sehen nur, was ein Mensch sieht, und reagieren verspätet. Echte Menschen sind damit nicht gemessen.
