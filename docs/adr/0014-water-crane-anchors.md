# 0014: Wasserkran als autoritatives Fahrziel mit bauartspezifischen Füllankern

Status: angenommen

## Anlass

Der Wasserkran steht im Vorfeld des Bw-Schuppens. Ein Klick bei ausgewählter Lok soll die richtige Wasserluke erreichen. Eine pauschale Lokmittenposition ist dafür unzureichend, insbesondere bei anderer Fahrzeuglänge, umgekehrter Lage und Schlepptender.

## Entscheidung

Der Renderer sendet `driveToWaterCrane` mit Fahrzeug- und Anlagenkennung. Die Simulation bestimmt die aktuelle Verbandszuordnung, prüft Spielerberechtigung, Stillstand, Arbeiten/Fahrstraße sowie die vorhandenen Füllanker und berechnet daraus das Spitzenziel für den regulären `driveTo`-Fahrauftrag. Fahrzeuglänge, mögliche Anfahrtrichtung und erforderliche Umkehr werden berücksichtigt. Fahrweg, Reservierung, Signale, Weichen und Betriebsbremsung verwenden unverändert die vorhandenen Prüfungen. Die Lok fährt weder geometrisch frei zum Kran noch wird ihre Grafik nachträglich passend verschoben. Wasserfassen wird anschließend bewusst gestartet; der Klick beginnt keinen Dienst während der Fahrt.

Füllanker und Fahrzeugteil-Geometrie liegen in reinen gemeinsamen Definitionen. T3 und T11 haben Körperanker, die G8.1 Wasseranker am Tenderteil. Für G8.1 werden Lok und Tender entlang desselben geordneten Verbandspfads separat abgetastet und dargestellt; die betriebliche Fahrzeug-ID, Gesamtlänge, Masse und Belegung bleiben unverändert. Die derzeitigen Teilmaße und Lukenpositionen sind gekennzeichnete Annahmen, die der geplante Ankereditor später korrigieren kann.

Die Anlagenkoordinaten beschreiben einen realen Kranstandort im Layout; es gibt keinen zusätzlichen festen Fahrzeughaltepunkt. Das Fahrziel entsteht aus Kranlage und Luke. Der Dienststand im Vorfeld erlaubt Wasser nur bei geometrischer Ausrichtung mit höchstens 5 cm Längsabweichung und erreichbarer Luke. Der Schuppen bietet Kohle und Reparatur; Wasserfassen ist ausschließlich am ausgerichteten Bw-Wasserkran möglich. Der Bahnsteigkran entfällt; dort werden keine neuen Wasserdienste mehr angenommen. Bereits bestätigte gespeicherte Bahnsteigdienste werden ausschließlich beim Laden als Altzustand akzeptiert und regulär beendet. Das gespeicherte Format erhält keine neuen Felder oder geänderten Fahrzeugidentitäten, daher keine neue Save-Version.

## Folgen und Grenzen

Eine noch nicht dokumentierte Bauart wird mit verständlichem Hinweis abgewiesen. Die Daten lassen sich ohne neue Zielberechnung erweitern, benötigen aber geometrisch passende Anker und gegebenenfalls eigene Fahrzeugteildefinitionen. Automatische Streckendienste bleiben vor manueller Übernahme geschützt. Das Bw ist ein Rangierbereich; Zugfahrten dürfen diese Prüfung nicht umgehen. Mit Wagen wird die Anfahrt für diesen Lokdienst abgewiesen.

Der allgemeine Fahrzeugbaukasten und eine vollständige Tender-/Radsatz-/Kupplungsrekonstruktion bleiben eigenständige Arbeiten. Die separate Tenderdarstellung der G8.1 reicht hier für den richtigen Füllanker; das Gesamtfahrzeug bleibt die autoritative betriebliche Einheit.
