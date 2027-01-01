# Spielkonzept: Iron Junction

Diese Seite hält die Designentscheidungen fest, an denen sich neue Karten und Systeme orientieren. Sie ist weder Spielanleitung noch Funktionsliste. Für die technische Umsetzung siehe [Technische Architektur](ARCHITECTURE.md). Wie Güter zwischen den Stationen laufen sollen, steht im [Güterkonzept](FREIGHT_CONCEPT.md). Verbindlich für Signale, Weichennummern und Stellwerkspläne neuer Karten sind die [Signalisierungsregeln](STATION_SIGNALLING.md).

## Eine Bahnhofsschicht um 1920

Der Spieler übernimmt eine Station. Er lässt Züge ein und aus, rangiert Wagen zu Anschlüssen und organisiert Übergaben. Die interessanten Entscheidungen entstehen, weil Gleise, Zeit, Fahrzeuge und Personal knapp sind: Rangiere ich jetzt oder halte ich den Fahrweg für den nächsten Zug frei? Welchen Wagen setze ich für den gemeldeten Bedarf ein?

Im manuellen Modus gehören Fahrweg- und Freigabeentscheidungen zum Spiel. Die Automatik nimmt Routine ab, ohne eine zweite Version der Betriebsregeln einzuführen. Historische Details lohnen sich besonders, wenn sie den Betrieb verständlicher machen oder einer Karte einen erkennbaren Charakter geben.

## Eine spielbare Station ist ein eigenes Level

Beim Start wählt der Spieler eine Station und übernimmt deren Schicht. Der Bezirk gibt den Fahrplan, die regionalen Warenströme und die Verbindungen vor. Jedes Stationslevel definiert seinen Gleisplan, die örtlichen Stellwerke und Anschlüsse, den Startbestand, die Kulisse und die Zuordnung der Zugdienste zu den Gleisen. Ein anderes Stationslevel ist keine Erweiterung der laufenden Karte. Ein Nachbar kann in dieser Schicht als virtuelle Gegenstelle auftreten, auch wenn dieselbe Station separat spielbar ist. Eine Verbindung im Streckennetz heißt nicht, dass beide Karten in derselben Schicht geladen werden.

Die Karte gibt der Schicht ihr Profil. **Falkenried** lebt von Übergaben und der Versorgung örtlicher Anschlüsse. **Kleinwalde** führt mit einer überschaubaren Schicht in die Bedienung ein. **Westhafen** soll Güter- und Hafenbetrieb in den Vordergrund stellen. Eine spätere bayerische Karte könnte mit einer knappen Schublok an einer Steilrampe eine andere Betriebsaufgabe bieten. Die Beispiele legen keine Reihenfolge und keinen Umsetzungsstand fest.

## Gemeinsames Spiel, unterschiedliche Aufgaben

Fahrstraßen, Block- und Fahrregeln, Kuppeln und Rangieren, Be- und Entladen sowie Bedienung und Darstellung kommen aus gemeinsamen Systemen. Ein Level legt fest, wo und wann sie zum Einsatz kommen; es kopiert sie nicht. Wenn zwei Karten denselben Gebäudetyp, eine Weiche oder ein Signal verwenden, nutzen sie dasselbe Bauteil. Eine neue, tatsächlich allgemeine Fähigkeit wird im gemeinsamen System ergänzt; örtliche Besonderheiten bleiben nach Möglichkeit in den Leveldaten.

Neue Detailtiefe soll sich an der gerade anstehenden Entscheidung messen lassen. Eine glaubwürdige Rampe ist interessant, weil die Schublok erst wieder verfügbar ist, wenn sie zurückkommt. Mehr Kulisse lohnt sich nur, solange Signale, Fahrzeuge und Rangierziele erkennbar und bedienbar bleiben.

## Zielbild für Bezirke und Reich

Für den späteren Ausbau sollen alle Bezirke dieselben Datenverträge für Orte, Betriebe, Bestände, Strecken, Blöcke, Betriebswerke, Fahrzeuge, Personal und Nachbarbeziehungen nutzen. Die Auswahl der Fahrzeuge und die örtlichen Anlagen kommen aus den Bezirksdaten. Falkenried bleibt als eigenständige Station zum Erproben der gemeinsamen Systeme erhalten.

Vorgesehen sind drei Simulationstiefen. Am Spielerbahnhof gelten die vollständige Fahrzeugphysik und die örtliche Sicherung. Der aktive Bezirk verfolgt einzelne Züge, Blockbelegung, Wagen, Umläufe, Wirtschaft und Lokdienste. Im übrigen Reich genügen zusammengefasste Warenströme und Fahrpläne. Beim Wechsel der Simulationstiefe bleiben Identität, Ladung, Standort, Laufleistung, Zustand und Vorräte erhalten. Die Übergabe wechselt die Zuständigkeit eindeutig.

Der Reiseverkehr folgt zunächst festen Umläufen. Für den Güterverkehr bestimmen Lager, Produktion, Bedarfe und bereits unterwegs befindliche Waren die Einfuhr. Verteiler bündeln Wagengruppen nach gemeinsamen Strecken. Der Tagesplan bestimmt die benötigten Lokomotiven einschließlich Rangierdienst, Wartungsfenstern und Reserve. Die Versorgung der Betriebswerke soll selbst wirtschaftlichen Bedarf erzeugen. Planmengen dürfen dabei nicht zusätzlich zu den realen Entnahmen als Verbrauch zählen.
