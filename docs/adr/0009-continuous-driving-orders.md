# ADR 0009 – Laufende Fahraufträge statt zusätzlichem Festlegen und Starten

Status: angenommen, 2026-11-30.

Der Spieler will mit einem gewählten Ziel weiterfahren, sobald Signal und Fahrweg freigegeben sind. Das erneute Festlegen und Starten nach jedem Signalhalt entfällt.

`Consist.journey` hält das eigentliche Ziel dauerhaft. Der UI-Befehl `driveTo` beauftragt sofort die Fahrt. `journeys.ts` berechnet den nächsten zulässigen Abschnitt und reserviert ihn über die vorhandene Command- und Konfliktlogik. Eine Haltanforderung verkürzt die Annäherung auf fünf Meter vor das zuständige Signal. Bei fehlendem manuellem Fahrweg wird höchstens bis zum nächsten Signal vorgezogen. Hauptsignale gelten für Zugfahrten; Gleissperrsignale für beide Betriebsarten.

Nach Freigabe wird derselbe Auftrag in beiden Stellwerksmodi erneut geprüft. Eine passende vorbereitete Fahrstraße wird weiterhin atomar übernommen. Weder Signalbedienung noch Fahrt dürfen die Konfliktprüfung umgehen. Automatische Weichenstellungen werden bei gescheiterter Buchung zurückgenommen. Identische Wartegründe werden nur einmal gemeldet.

Am Ziel und Kuppelhalt enden Auftrag und Fahrzeugfahrstraße. Manuelles Anhalten ersetzt den alten Auftrag durch den endlichen Betriebsbremsweg und gibt ihn erst nach Stillstand frei. Ein abgebrochener Warteauftrag wird durch spätere Signalfreigabe nicht wieder gestartet. Ohne Ziel fährt kein Fahrzeug.

Die G8.1- und T11-Fahrer benutzen denselben laufenden Auftrag für ihre Fahrtabschnitte. Umläufe, Wendezeit und Fahrgastwechsel bleiben eigene Zustände. Die alten expliziten Fahrbefehle bleiben für historische Stände und Kernprüfungen erhalten, werden für neue Kartenaufträge aber nicht benötigt.

Format v9 speichert laufende Aufträge. Vorgemerkte Ziele und vorbereitete/aktive v8-Fahrzeugfahrten werden ohne Positionssprung übernommen. Ältere historische Profile werden mit der bisherigen Migration weiter unterstützt.

## Rangierziele hinter Handweichen

Die Grenze der Stellwerksfahrstraße vor einer Handweiche beschränkt nur die Vorbereitung im Stellwerk. Der Fahrauftrag behält das gewählte Rangierziel. Bei passender Lage sichert die Fahrzeugreservierung auch die Handweiche und den anschließenden Abschnitt. So entfällt ein zweiter Auftrag für einen bereits freien Weg. Im Handbetrieb begrenzt die erste falsch liegende Weiche die Rangierfahrt. Der Zwischenhalt ergibt sich aus dem Freimeldebereich der Weiche und dem Halteabstand. Damit gilt dieselbe Regel auch auf Gleisen ohne festgelegte Fahrstraßengrenze. Die Weiterfahrt benötigt dieselben Signal-, Weichen- und Belegungsprüfungen wie die erste Buchung.
