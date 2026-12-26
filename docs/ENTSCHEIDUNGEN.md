# Entscheidungen

| Was | Warum |
|---|---|
| Mechanik wie Tiny Wings, mit Einhorn | Wunsch. Ein Einhornspiel mit genau dieser Steuerung war nicht zu finden (Suche im Dezember 2026, auch in den 317 Spielen von js13kGames 2026). Am nächsten kommt „Sternenschweif, Magischer Einhornflug“ (2014), es hat aber feste Level. |
| Keine Münzen | Wunsch |
| Schweif kommt durch Schwung, nicht nach drei guten Rutschern | So hat der Nutzer es beschrieben. Im Vorbild löst eine Reihe von drei das „Fieber“ mit doppelten Punkten aus. Schwung ist Tempo und Höhe zusammen (`swing`). Nach Tempo allein flackerte der Schweif, weil es oben auf hohen Hügeln kurz langsam wird. |
| Einhorn aus Klötzen, Mähne und Schweif weich | Wunsch. Verworfen: rundes Einhorn mit großen Augen („Glubschaugen“), Mähne aus Klötzen, Mähne aus einzelnen Zacken, Einhorn aus kleinen Pixeln mit großem Kopf, das alte mit kürzerem Körper (Kopf wirkte zu groß). „Genau die alten“ bleiben, nur die Mähne ist auf Wunsch voller: Im Flug hob sie sich vom Hals ab, und der sah kahl aus. |
| Blumen und Bäume weich gezeichnet | Wunsch: keine Blumen aus Klötzen |
| Jedes Einhorn mit eigener Schweiffarbe | Wunsch |
| Hügel aus Kreisbögen, sieben Figuren (`FIGURES`) | Wunsch: tiefer, kugeliger, ausgeschwungen, nicht alle gleich groß. Verworfen: gleichmäßige Kosinus-Wellen, die sahen langweilig aus. |
| Sechs Landschaften, am Start frei wählbar | Wunsch. Alle fahren sich gleich, nur das Aussehen ist anders. Jede geht endlos weiter, bis die Nacht kommt. |
| Viel fliegen, wenig Strafe | Wunsch nach dem ersten Spielen: „fliegt zu wenig“, „nicht so schwierig“. Weniger Schwerkraft ohne Finger, zu spätes Loslassen kostet kaum etwas (`late`), eine schlechte Landung lässt mindestens 55 % Tempo (`keep`). |
| Wer ins Meer fällt, hüpft weiter | Wie im Vorbild kann man nicht verlieren, außer gegen die Nacht. Es kostet nur Tempo. |
| Am Ende schläft es ein, „Gute Nacht“ | Nichts wird bestraft. |
| Quer und hochkant | Ein iPhone lässt sich von einer Webseite nicht drehen, und viele haben die Drehsperre an. |
| Ton über Web Audio, Art „ambient“ | Eigene Musik läuft weiter, der Stummschalter gilt. |

## Werte des Fahrgefühls
Mit Testspielern gemessen (`node tools/tune.mjs '{}'`, mittlerer Wert), in Klammern vor „mehr fliegen, leichter“ (fast dieselben Hügel):

| | Zeit | in der Luft | Schweif zuerst nach |
|---|---|---|---|
| Anfänger | 230 Sek. (83) | 60 % (36) | 7 Sek. (34) |
| Geübt | 325 Sek. (238) | 74 % (62) | 3 Sek. (7) |

Die Testspieler sehen nur, was ein Mensch sieht, und reagieren verspätet. Echte Menschen sind damit nicht gemessen.
