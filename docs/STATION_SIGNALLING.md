# Signalisierung neuer Stationskarten

Diese Regeln gelten für jede neue Karte und für Umbauten an Gleisen oder Signalen. Sie fassen die Nacharbeit an Westhafen zusammen. Sie sind Spielregeln für lesbare und bedienbare Karten, keine Auswertung einer preußischen Vorschrift. Aufbau und Begriffe stehen in `ARCHITECTURE.md` (Fachliche Leitplanken), Quellen und Abweichungen einzelner Karten in `HISTORICAL_REFERENCE.md`.

## Reihenfolge beim Entwurf

1. Stellwerke festlegen und jede ferngestellte Weiche einem Stellwerk zuordnen.
2. Je Stellwerk alle Gleise durchgehen, auf denen Züge ankommen, und dort ein Hauptsignal setzen.
3. Ausfahrsignale, dann Vorsignale setzen.
4. Rangierwege durchspielen: Gleissperrsignale (Hs), Rangierhalttafeln (Ra) und Ausziehwege setzen.
5. Signalbilder und Doppelhebel aus dem Fahrstraßenkatalog prüfen.
6. Gleisplan zeichnen und Nummern von links nach rechts prüfen.

## Welche Signale nötig sind

- **Einfahrt:** Jedes Gleis, auf dem Züge aus Richtung eines anderen Stellwerks oder der Strecke ankommen, hat vor der ersten Weiche ein Hauptsignal dieses Stellwerks.
- **Ausfahrt:** Jedes Bahnsteiggleis hat für jede Ausfahrrichtung ein Hauptsignal. Gütergleise dürfen sich ein Gruppenausfahrsignal teilen, jedes Gleis hat dann ein eigenes Hs.
- **Deckung:** Abzweige zwischen zwei Stellwerken haben auf jedem zulaufenden Gleis ein Deckungssignal. Es entfällt, wenn das vorige Hauptsignal den Weg über den Abzweig bereits deckt.
- **Rangieren:** Ein Hs steht an jedem Gleis, aus dem in einen ferngestellten Weichenbereich rangiert wird, auch an Anschlüssen, Bw und Abstellgleisen. Ausgenommen sind Umfahrgleise, in denen die Lok bis zum nächsten Hs nach eigenem Ermessen fährt.
- **Ausziehen:** Zu jeder Ra gehört ein Hs für die Rückfahrt (`pullOutSignal`). Es zeigt in die Gegenrichtung.

## Wo sie stehen

| Signal                                               | Regel                                                                                   |
| ---------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Hauptsignal vor einer Weichenspitze                  | 40 bis 100 m davor, mindestens 20 m                                                     |
| Hauptsignal vor zusammenlaufenden Gleisen            | rund 100 m vor der Weiche, immer vor dem Grenzzeichen; angestrebt sind 40 m bis dorthin |
| Hs am Standort eines Hauptsignals                    | in Fahrtrichtung 5 m vor dem Hauptsignal                                                |
| Hs für die Rückfahrt bei weit entferntem Hauptsignal | nah an der Weiche, damit der Rangierweg kurz bleibt                                     |
| Ra vor einem Hauptsignal der Ausfahrt                | 30 m davor                                                                              |
| Ra hinter einem Einfahrsignal                        | 30 bis 100 m dahinter, Richtung Bahnhof                                                 |
| Vorsignal                                            | 700 m vor dem Hauptsignal; auf kurzen Verbindungen so weit wie möglich                  |
| Hauptsignal und Vorsignal der Gegenrichtung          | das Hauptsignal steht in Fahrtrichtung zuerst                                           |

- Vor jedem Hauptsignal, an dem ein Zug warten kann, passt der längste dort fahrende Zug zwischen Signal und Grenzzeichen der letzten Weiche.
- Kein Signal steht auf oder unmittelbar an einem Bahnübergang. Ein wartender Zug sperrt ihn möglichst nicht.
- Signale paralleler Gleise stehen auf gleicher Höhe, wenn die Weichen es erlauben.
- Reicht der Platz nicht, gilt der größte mögliche Abstand. Die Abweichung steht mit Grund in `HISTORICAL_REFERENCE.md`. Bei neuen Karten zuerst das Gleis verlängern.

## Hp 1 und Hp 2

- Führt mindestens ein Fahrweg bis zum nächsten Hauptsignal über einen Weichenbogen, hat das Signal zwei Flügel. Bei Gruppenausfahrten zählen die Weichen zwischen Gruppengleis und Signal mit.
- Ein Doppelhebel entsteht nur, wenn ein Signal beide Bilder zeigen kann.

## Weichen, Hebel und Namen

- Ein örtlicher Handweichenbereich braucht eine eigene Grenze: Zwischen dem letzten Hs des Stellwerks und der Handweiche muss der längste dort rangierende Verband Platz finden, ohne das Hs zu passieren. Fehlt dieser Platz, gehört die Weiche zum Stellwerk und bekommt Hebel und Fahrstraßen. Stumpfe Ladegleise dahinter brauchen für den Rückweg kein eigenes Hs, solange dort nur ein Verband rangiert.
- Weichen sind je Stellwerk von West nach Ost lückenlos nummeriert, bei gleicher Lage von oben nach unten. Die Weichenhebel stehen in derselben Reihenfolge, die Signalhebel alphabetisch nach dem Namen ohne „Hs“ und dann nach Zahlen, je Hauptsignal zuerst seine Hs. Eigene Nummerierungen (`numbering`) nur mit Grund.
- Zwei Weichen haben einen Hebel und eine Nummer, wenn eine allein nie sinnvoll umliegt: beide Enden eines Gleiswechsels, jeder Diagonale eines Hosenträgers und des Bogens einer EKW. Das ergibt sich aus dem Netz und wird nicht eingetragen: Beide Weichen gehören zum selben Stellwerk, ihr zweiter Zweig ist dasselbe Gleis, es ist höchstens 100 m lang und trägt weder Signal noch Tafel. Auf längeren Verbindungen kann ein Zug stehen, dort bleiben zwei Hebel.
- Gleichartige Signale mit laufender Nummer (Deckungssignale D1, D2, …) zählen ebenfalls von West nach Ost.
- Ein Hs, das zu einem Hauptsignal gehört, trägt dessen Namen: Hs P1 bei P1, bei einer Gruppenausfahrt mit der Gleisnummer dahinter (Hs P 3, Hs P 4 bei P). Der Name ergibt sich aus dem Netz (`signal-labels.ts`). Jedes andere Hs heißt nach seinem Gleis oder Ort (Hs R3, Hs Post, Hs Kai). Interne Gleiskennungen erscheinen nie in der Beschriftung, und kein Name kommt in einem Stellwerk doppelt vor. Der Name muss auf das Hebelschild passen, also höchstens vier Zeichen nach „Hs“.

## Streckenblock

- Hat eine Strecke zwei Richtungsgleise, trägt jedes in den Streckendaten sein Gleis (`track`). Es steht im Blockapparat und bei den Zugmeldungen hinter dem Nachbarnamen, damit sich die Blockfelder unterscheiden. Die Gleise einer Strecke stehen im Blockapparat untereinander, der ganze Kasten hat eine Kurbel.

## Gleisplan

- Weichen und Signale stehen im Plan in derselben Reihenfolge von links nach rechts wie auf der Karte. Weichen, die auf der Karte fast übereinander liegen, dürfen auch im Plan fast übereinander liegen.
- Unterführungen erscheinen als unterbrochene Linie, Anschlüsse liegen auf der richtigen Seite.
- Lagezeichen + und − berühren sich nicht.

## Prüfung

`tests/unit/station-signal-rules.test.ts` und `tests/unit/signal-turnout-clearance.test.ts` prüfen fertige Karten automatisch auf Weichenabstand, Reihenfolge von Hs und Hauptsignal, Ausziehsignale, Nummerierung und EKW-Hebel. `tests/ui/track-plan.test.tsx` prüft die Lagezeichen im Gleisplan.

Von Hand bleiben: fehlende Signale, Zuglängen vor Signalen, Bahnübergänge, Reihenfolge im Gleisplan und ein Vormittag im Automatikbetrieb. Danach je Stellwerk eine Ein- und Ausfahrt von Hand stellen und den Gleisplan zusammen mit der Karte zur Abnahme vorlegen.
