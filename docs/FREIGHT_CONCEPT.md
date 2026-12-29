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

Einen zweiten Verteiler gibt es noch nicht. Ziele ab Westhafen sind Falkenried mit seinem Bedarf an Kohle und Seefisch sowie die Großstadt, die jede dorthin geschickte Hafenware abnimmt (#417).

Mögliche Engpässe:

- Nach Falkenried führt nur ein Gleis, das sich Güter- und Personenzüge teilen.
- Eine einzige Rangierlok bedient Hafen und Sortierung.
- Am Ladehof G4 wird geladen, dort sollen keine sortierten Wagen warten.

## Zuglängen

- **Im Spiel:** Ein Zug mit 20 offenen Wagen, Packwagen und T 16.1 ist 197 m lang und passt in jedes Gütergleis von Westhafen. An den Streckenenden dürfen Züge heute höchstens 220 m lang sein. Längere Züge brauchen dort zuerst mehr Platz.
- **Historisch:** Die [EBO 1904, § 54](https://de.wikisource.org/wiki/Bekanntmachung,_betreffend_die_Eisenbahn-Bau-_und_Betriebsordnung) erlaubt Güterzügen auf Hauptbahnen bis 45 km/h höchstens 120 Wagenachsen, also 60 zweiachsige Wagen. Bei höherer Geschwindigkeit sinkt die Grenze bis auf 60 Achsen bei 56 bis 60 km/h. Auf Nebenbahnen gelten bis 30 km/h höchstens 100 Achsen. Bei günstigen Verhältnissen konnte die Aufsicht auf Hauptbahnen bis 45 km/h auch 150 Achsen zulassen.
- Die 20 Wagen sind damit eine Grenze des Spiels, keine historische.

## Mengen und Verbrauch

Ein Zug mit 20 Wagen zu 15 t braucht 300 t Ladung. Das Kohlelager in Westhafen fasst 270 t, startet mit 135 t und erhält 150 t am Tag, ein voller Ganzzug passt damit noch nicht.

Westhafen verbraucht als Kreisstadt 196 t am Tag (#417). Alles kommt über den Hafen und wird am Ladehof G4 entladen:

| Ware        | Bedarf (t/Tag) | Quelle | Aufkommen (t/Tag) | Wagen je Tag |
| ----------- | -------------- | ------ | ----------------- | ------------ |
| Kohle       | 90             | K2/K3  | 150               | 6            |
| Seefisch    | 18             | K1     | 45                | 1 bis 2      |
| Kartoffeln  | 30             | F2     | 36                | 2            |
| Schnittholz | 30             | F1     | 36                | 2 bis 3      |
| Stückgut    | 28             | L1     | 36                | 3            |

Falkenried bezieht davon 30 t Kohle und 6 t Seefisch am Tag, das Bw seine Lokkohle. Den Rest kann der Spieler in die Großstadt schicken. Engpass sind die Wagen: Mit den zwei offenen Wagen vom Spielbeginn kommen bei drei Umläufen am Tag rechnerisch etwa 60 bis 75 t Kohle am Ladehof an.

### Tagesmengen der Rohstofferzeuger

Diese Werte sind Planungswerte aus dem Wirtschaftsplaner ([#411](https://github.com/Skanky0815/IronJunction/issues/411)), im Spiel gilt davon bisher nur der Schotter in Falkenried (#417). Jahresmengen sind auf 300 Arbeitstage umgerechnet, Rüben auf rund 85 Kampagnentage. Die Wagen sind mit 15 t gerechnet, bei Rundholz mit 12 t.

| Erzeuger                      | Planung (t/Tag) | Wagen | Vergleich um 1920 (t/Tag)          |
| ----------------------------- | --------------- | ----- | ---------------------------------- |
| Kohlezeche                    | 300             | 20    | kleine Zeche etwa 170              |
| Großzeche                     | 1.200           | 80    | große Ruhrzechen 865 bis 1.600     |
| Erzgrube                      | 90              | 6     | etwa 85                            |
| Steinbruch, Schotter          | 150             | 10    | etwa 340, schwach belegt           |
| Steinbruch, Kalkstein         | 60              | 4     | geschätzt                          |
| Forst, Rundholz               | 72              | 6     | etwa 70                            |
| Saline, Salz                  | 24              | 2     | etwa 25 bis 30                     |
| Fischanlandung                | 45              | 3     | etwa 160 im größten Hafen          |
| Rübenanbau, nur Kampagne      | 120             | 8     | eine Zuckerfabrik braucht etwa 290 |
| Ackerbau, Getreide/Kartoffeln | je 24           | je 2  | nur Hektarerträge bekannt          |
| Tongrube                      | 45              | 3     | geschätzt                          |
| Viehhaltung, Vieh/Rohmilch    | 15 / 12         | je 1  | geschätzt                          |

Eine Kohlezeche füllt damit einen Ganzzug mit 20 Wagen am Tag, eine Großzeche vier. Die übrigen Rohstoffbetriebe liefern Wagengruppen, die erst ein Verteiler zu Ganzzügen sammelt.

Quellen:

- **Kohle:** Ruhrzechen [1908/09](https://digi.bib.uni-mannheim.de/fileadmin/gb/1700721860/pdf/1700721860_0018.pdf) und [1909/10](https://digi.bib.uni-mannheim.de/fileadmin/gb/1700721860/pdf/1700721860_0050.pdf), klein: [Zeche Klosterbusch](https://de.wikipedia.org/wiki/Zeche_Klosterbusch) 1920
- **Eisenerz:** [Reichsdurchschnitt 1925](https://digi.bib.uni-mannheim.de/fileadmin/statjahrb/514401303_1927/pdf/514401303_0149.pdf)
- **Salz:** [Durchschnitt je Saline 1913 und 1924](https://digi.bib.uni-mannheim.de/fileadmin/statjahrb/514401303_1927/pdf/514401303_0151.pdf)
- **Rüben:** [Zuckerfabriken 1920/21](https://digi.bib.uni-mannheim.de/fileadmin/statjahrb/514401303_1924/pdf/514401303_0135.pdf)
- **Rundholz:** [Waldbahn Pfalzdorf 1922](https://www.kuladig.de/Objektansicht/O-CW-20120420-0001), mit angenommenen 0,8 t je Festmeter
- **Fisch:** [Geestemünde 1913](<https://de.wikipedia.org/wiki/Fischereihafen_(Bremerhaven)>), Auktionsumsatz
- **Getreide und Kartoffeln:** [Erträge 1920](https://digi.bib.uni-mannheim.de/fileadmin/statjahrb/514401303_1921/pdf/514401303_0104.pdf)
- **Schotter:** [zwei Werke 1933](https://digi.bib.uni-mannheim.de/~jkamlah/Handbuch_dt_AG_old/Auflage_25-45/1006345701_193300383/pdf/1006345701_0855.pdf), nur aus einem Suchtreffer bekannt und nicht geprüft

Bei Fisch, Schotter, Getreide und Kartoffeln ist die Menge frei auf eine spielbare Größe gesetzt.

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
