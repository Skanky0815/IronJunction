# ADR 0002: Bremskurven, Fahrstraßen und örtliche Hebelstellwerke

Status: angenommen

## Umsetzungsschritt

1. Eigenständiges Bewegungsmodul: massen-/leistungsabhängige Beschleunigung, begrenzte Betriebsbremsung, kinematisch integrierter Bremsweg bis zum Ziel oder Belegungshalt. Der Befehl Anhalten leitet eine Betriebsbremsung ein.
2. Fahrwege vor der Abfahrt atomar reservieren: metrische Gleisintervalle und exklusive Weichenbereiche. Gegenfahrten und kreuzende Weichennutzungen werden abgewiesen, bevor ein Verband losfährt. Annäherung an abgestellte Wagen bleibt bis zum sicheren Kuppelhalt zulässig.
3. Teilauflösung anhand der hintersten Fahrzeugkante statt Lokposition. Am Halt werden ungenutzte Reservierungen zurückgenommen; unter Fahrzeugen bleiben Weichen über Gleisfreimeldung gesperrt.
4. Drei örtliche Stellwerke für Westkopf, Ostkopf und Industrieanschlüsse. Die schematischen Hebel senden normale Weichen-Commands; Belegung und Reservierungen sperren beide Bedienwege gleichermaßen.
5. Format v2 mit expliziter Migration von v1. Alte aktive Fahrten werden bei der Migration an ihrer vorhandenen Position angehalten; v2 erhält aktive Fahrt und Reservierung beim Laden.
6. Tests für Geschwindigkeitsverlauf, Bremsweg/Anhalten, schwere Verbände, Belegungshalt, Gegen-/Konfliktfahrten, letzte-Wagen-Freigabe, Speicherprüfung/Migration und Hebelbedienung im Browser.

## Abgrenzung

Keine vollständige Stellwerkssimulation mit Drahtzügen, Verschlussregister, Hauptsignalen oder Flankenschutz. Manuelle Weichenstellung bleibt Voraussetzung der Wegsuche. Reservierungskonflikte führen zu einer verständlichen Ablehnung; automatische Warteschlangen und Fahrpläne folgen später. Die Spielwelt behält eine Lok; Mehrfahrzeug-Konflikte werden mit zusätzlichen Testfahrzeugen geprüft. Geschwindigkeitsgrenzen des verbleibenden Fahrweges werden konservativ für die ganze Fahrt berücksichtigt.
