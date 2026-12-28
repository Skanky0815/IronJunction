# Güterkonzept: Ganzzüge und Verteilergüterbahnhöfe

Diese Seite hält fest, wie Güter zwischen den Stationen laufen sollen. Sie trennt Entscheidungen von Vorschlägen und offenen Fragen und beschreibt keinen Umsetzungsstand. Allgemeine Grundsätze stehen im [Spielkonzept](GAME_CONCEPT.md), die Technik in der [Technischen Architektur](ARCHITECTURE.md).

## Entschieden

- **Der Spieler entscheidet immer, wohin ein Zug fährt und wann.** Das Spiel zeigt, wer worauf wartet. Es verteilt Ware nicht selbst und schickt keinen Zug des Spielers ohne seine Entscheidung ab.
- **An der Quelle lässt sich der ganze Verband beladen.** An einer Zeche stehen etwa 10 bis 20 Wagen, auch für verschiedene Städte und Betriebe.
- **Ganzzüge sind das Ziel.** Dafür müssen nicht immer alle Betriebe beliefert werden. Reicht die Ware nicht, wartet ein Betrieb auf den nächsten Zug.
- **Züge gehen zum nächsten Verteilergüterbahnhof.** Dort entstehen daraus örtliche Übergaben oder neue Züge.
- **Ein fertiger Zug geht wie eine Übergabe als Ganzzug zum nächsten Verteiler.**
- **Der Spieler fährt nur Rangierfahrten selbst.** Streckenfahrten übernimmt das Personal.
- **Streckenloks gehören dem Spieler und stehen am Verteiler.** Ein Verteiler startet mit einer Rangierlok und einer Streckenlok.
- **Züge haben vorerst höchstens 20 Wagen.**

## Ablauf

1. An der Quelle belädt der Spieler den ganzen Verband und schickt ihn zu einem Verteiler.
2. Im Verteiler zerlegt die Rangierlok den Zug nach Zielen.
3. Wagen für örtliche Betriebe werden zugestellt, die übrigen zu neuen Zügen zusammengestellt.
4. Der Spieler übergibt einen fertigen Zug mit Packwagen an die Streckenlok und wählt das Ziel.
5. Die Streckenlok wartet im Bw, setzt sich vor den Zug, macht die Bremsprobe und fährt ab.
6. Nach einem Aufenthalt am Ziel kehrt sie zurück, wenn möglich mit leeren Wagen, und fährt wieder ins Bw.

Schritt 5 und 6 sind in der Testebene `westhafen-verteiler` mit einer preußischen G 12.1 ausgearbeitet. Bremsprobe (5 Minuten) und Aufenthalt (30 Minuten) sind angenommene Spielwerte.

## Westhafen als erster Verteiler

Westhafen ist als erster Verteiler vorgesehen. Der Personenverkehr nutzt P1 bis P4, der Güterbahnhof mit G1 bis G6 liegt getrennt davon.

Vorschlag für die Gleise:

| Gleis | Nutzlänge | Aufgabe                  |
| ----- | --------- | ------------------------ |
| G1    | 539 m     | Einfahrt der vollen Züge |
| G2    | 467 m     | Durchgangsgüterzug       |
| G3    | 386 m     | Großstadt und Rosenburg  |
| G4    | 305 m     | Ladehof                  |
| G5    | 439 m     | Leerwagen und Reserve    |
| G6    | 367 m     | Falkenried               |

Die Nutzlänge ist der Abstand zwischen den Rangiersignalen an beiden Gleisenden.

Einen zweiten Verteiler gibt es noch nicht. Bis dahin dient Falkenried als Ziel, weil von den Nachbarn nur dieser Bahnhof Ladung aus Westhafen annimmt.

Mögliche Engpässe:

- Nach Falkenried führt nur ein Gleis, das sich Güter- und Personenzüge teilen.
- Eine einzige Rangierlok bedient Hafen und Sortierung.
- Am Ladehof G4 wird geladen, dort sollen keine sortierten Wagen warten.

## Zuglängen

- **Im Spiel:** Ein Zug mit 20 offenen Wagen, Packwagen und T 16.1 ist 197 m lang und passt in jedes Gütergleis von Westhafen. An den Streckenenden dürfen Züge heute höchstens 220 m lang sein. Längere Züge brauchen dort zuerst mehr Platz.
- **Historisch:** Die [EBO 1904, § 54](https://de.wikisource.org/wiki/Bekanntmachung,_betreffend_die_Eisenbahn-Bau-_und_Betriebsordnung) erlaubt Güterzügen auf Hauptbahnen bis 45 km/h höchstens 120 Wagenachsen, also 60 zweiachsige Wagen. Bei höherer Geschwindigkeit sinkt die Grenze bis auf 60 Achsen bei 56 bis 60 km/h. Auf Nebenbahnen gelten bis 30 km/h höchstens 100 Achsen. Bei günstigen Verhältnissen konnte die Aufsicht auf Hauptbahnen bis 45 km/h auch 150 Achsen zulassen.
- Die 20 Wagen sind damit eine Grenze des Spiels, keine historische.

## Mengen und Verbrauch

Ein Zug mit 20 Wagen zu 15 t braucht 300 t Ladung. Zwei heutige Werte passen noch nicht dazu:

- Das Kohlelager in Westhafen fasst 180 t und erhält 10 t Nachschub je Stunde.
- Falkenried nimmt aus Westhafen nur Kohle an, höchstens 60 t. Das sind vier Wagen.

### Tagesmengen der Rohstofferzeuger

Offen. Zu klären ist, wie viele Tonnen je Betriebstag eine Zeche und die übrigen Rohstoffbetriebe erzeugen und wie viele Ganzzüge daraus entstehen. Die Werte werden mit dem Wirtschaftsplaner ([#411](https://github.com/Skanky0815/IronJunction/issues/411)) ermittelt und hier ergänzt.

## Vorschläge, noch nicht entschieden

- **Ziel eines Wagens:** Es wird beim Beladen gesetzt und darf im Verteiler geändert werden, wenn ein anderer Betrieb dringender wartet.
- **Ein Verteiler je Land:** Die Idee ist, dass jedes Land einen eigenen Verteiler hat. „Land“ wäre dabei eine Bahnverwaltung. Alle heutigen Stationen gehören zu Preußen, der nächste Verteiler käme also mit der ersten Station eines anderen Landes.
- **Keine Mindestlänge:** Auch ein kurzer Zug darf fahren. Volle Züge lohnen sich, weil eine Fahrt mehr Fracht bringt.

## Was dafür noch fehlt

Vorgeschlagene Reihenfolge:

1. Fracht auf der Durchreise, etwa von einer Zeche über Westhafen in eine andere Stadt. Heute muss Quelle oder Ziel am Bahnhof selbst liegen.
2. Mehrere Wagen auf einmal einem Ziel zuweisen.
3. Großstadt und Rosenburg als Ziele sowie Städte und Werke mit größerem Verbrauch. Das ändert das Spielstandformat und sollte deshalb zusammen kommen.
4. Eine Zeche als Quelle für ganze Züge.
5. Ein zweiter Verteiler als Gegenstelle für die Ganzzüge.
