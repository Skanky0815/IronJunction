# Fahrzeugkauf über die Übergabe und begrenzte Werkstatt

## Entscheidung

Gekaufte Fahrzeuge erscheinen nicht an einem Punkt in der Anlage, sondern kommen mit der nächsten Übergabe aus Lindenau. So gelten für sie dieselben Einfahr-, Signal- und Belegungsregeln wie für jeden Zug, und kein Fahrzeug kann auf einem belegten Gleis entstehen. Bezahlt wird beim Kauf; bis zur Auslieferung existiert nur der Kaufeintrag. Was nicht mehr in den Übergabezug passt, wartet auf die nächste Übergabe.

Der Kaufeintrag (Bauart, laufende Nummer, Zeit, Übergabe) ist die einzige gespeicherte Quelle; das Fahrzeug selbst wird daraus deterministisch gebaut. Damit bleibt die Spielstandprüfung bei ihrem Muster, alle Fahrzeuge aus bekannten Flotten zu rekonstruieren.

Wartung ist an Betriebsgrößen gebunden (Fahrstunden, Kilometer, Zustand) und wirkt über schnelleren Verschleiß statt über Sperren. Der vorhandene Werkstattdienst im Lokschuppen übernimmt fällige Wartung mit längerer Dauer und Gebühr, statt einen zweiten Diensttyp einzuführen.

Die Werkstatt hat zwei Plätze. Die Warteschlange gehört zum Spielzustand und ordnet Loks in der Reihenfolge ihres Dienstwunsches; die erste startbereite Lok am Stand beginnt automatisch über denselben Command wie der Spieler. Wer den Stand verlässt, verliert seinen Platz, damit eine abgefahrene Lok die Schlange nicht blockiert.

## Grenzen

Kein Verkauf, keine Wagenwartung, keine Personal- oder Ersatzteilplanung. Automatische Streckendienstloks gehören nicht dem Spieler und brauchen keine Wartung. Spielstandformat 40.
