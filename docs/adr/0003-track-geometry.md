# ADR 0003: Tangentiale Gleisgeometrie und Kreuzungsressourcen

Status: angenommen

## Umsetzung

1. Zusammengesetzte kubische Kurven mit adaptiver Bogenlängentabelle, analytischer Tangente/Krümmung und numerischer Radiusprüfung. Gegenbögen werden aus Kreisbogensegmenten aufgebaut, Geraden schließen tangential an.
2. Bahnhofsgleise erhalten echte Parallelabschnitte und tangentiale Weichenbögen. Zungen, Herzstück und Radlenker werden aus den versetzten Schienenlinien abgeleitet. Spurweite 1,435 m; vereinfachte Bauformen ohne normative Bauartzulassung.
3. Weichenbereiche reichen bis hinter den geometrisch abgeleiteten Freimeldepunkt. Die fünf Meter Sicherheitsraum gelten zusätzlich; Zungen und Herzstücke dürfen nicht unter nachlaufenden Wagen umgestellt werden.
4. Eine neue Werksverbindung kreuzt die östliche Strecke niveaugleich. Geometrische Kreuzungen werden erkannt und bilden gemeinsame exklusive Reservierungsressourcen, unabhängig von der topologischen Trennung der beiden Gleise.
5. Format v3. v1/v2-Stände werden nur für das bekannte alte Netz eingelesen. Verbände werden über ihre führende Kante relativ auf die neue Geometrie abgebildet und angehalten. IDs, Reihenfolge und Abstände bleiben erhalten. Nicht konfliktfrei abbildbare Stände werden mit Erklärung abgewiesen; der gespeicherte Originalstand bleibt unverändert. Aktive v3-Fahrten bleiben deterministisch fortsetzbar.
6. Tests: Tangenten, Bogenlänge, Radius, Schienenabstand, Herzstücklage, gültige Übergänge, Kreuzungsreservierung/-freigabe nach letztem Wagen, Belegungsschutz, Rangierregression, Migration und Browserinspektion.

## Grenzen

Noch keine Klothoiden, Überhöhung, Bogenweichen, DKW/EKW, Bauwerkzeuge oder vollständige signaltechnische Flankenschutzlogik. Kreisstücke werden durch kurze kubische Béziersegmente angenähert. Radiuswerte sind numerische Näherungen. Die Kreuzung erlaubt nur die beiden vorhandenen Durchfahrten.

## Ergänzung des Arbeitsauftrags: Signale und Fahrzeugpark

Im selben Schritt wünscht der Nutzer preußische Form-/Gleissperrsignale um 1920 und eine T3 mit zeitgenössischen Wagen. Signaldefinitionen und Freigabeanforderungen liegen im autoritativen Zustand. Eine Fahrstraße enthält die zugehörigen Durchfahrterlaubnisse; die Formstellung wird aus Erlaubnis, Spitzenposition und örtlicher Weichenstellung abgeleitet. Zurückfallen auf Halt und Verriegelung bis Zugschluss sind unabhängig. Es gibt noch keine getrennte Zug-/Rangierbetriebsart.

Der historische Fahrzeugpark ersetzt die modernen Platzhalter. Bei v1/v2-Migration werden deshalb auch Fahrzeugdaten auf die neuen Typen umgestellt; IDs, Reihenfolge, Zustand, Kilometer- und Stundenwerte bleiben erhalten. Absolute Fahrzeugpositionen können sich durch neue Geometrie und Längen ändern. Ein alter Spielstand wird dabei nicht überschrieben.

Siehe `docs/HISTORICAL_REFERENCE.md` für Quellen, angenäherte Bauarten und historische Vereinfachungen.

## Ergänzung: manuelle Festlegung, Gruppenausfahrt und Darstellung

Die spätere Präzisierung des Nutzers betrifft die Fahrstraße selbst, keine unabhängige Streckensperrung. Deshalb erfolgt die Bedienung nun in vier Schritten: Fahrziel vormerken → Fahrstraße festlegen → Fahrt starten → manuell auflösen. Vor Abfahrt ist Zurücknehmen möglich; während einer aktiven Fahrt ist Auflösen gesperrt. Nach Halt bleiben alle Ressourcen festgelegt. Die frühere automatische Teilauflösung aus ADR 0002 wird damit für diesen Bedienmodus ersetzt. Fahrzeugbelegung schützt Weichen und Kreuzungen auch nach einer Auflösung.

Gleis 2 und 3 bilden Übergabe I/II. Ein gemeinsames einflügeliges Ausfahrsignal P steht hinter dem Ostkopf; örtliche Gleissperrsignale kennzeichnen den freigegebenen Fahrweg. Weichenlaternen sowie animierte Signalflügel/-scheiben ersetzen rein abstrakte Stellungsmarker. Die Hp-0/1/2-Zuordnung ergänzt die historischen Signalnummern als Bedienhilfe.
