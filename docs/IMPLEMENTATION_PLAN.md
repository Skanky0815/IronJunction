# Implementierungsplan

1. Foundation: Strict TypeScript, Vite, React, PixiJS 8, fester 50-ms-Takt im Worker, typisierte Commands und serialisierbare Snapshots.
2. Gleisnetz: getrennte Topologie und kubische Bézier-Geometrie, numerische Bogenlängentabellen, richtungsabhängige Übergänge an Weichen.
3. Fahrzeuge: persistente Identitäten, geordnete Verbände mit gemeinsamem Gleispfad und metrischen Abständen; Richtungswechsel durch Umkehr des gesamten Pfades.
4. Rangieren: Zielbefehle, belegungsabhängiger Halt, Kuppeln und Teilen mit physisch erhaltenen Wagenpositionen.
5. Bedienung: prozedurale Landschaft, verschiebbare/zoombare Karte, Inspektor, Weichen, Aufträge, Pause/Tempo und IndexedDB-Spielstände.
6. Prüfung: Geometrie, Weichen, lange Verbände, Belegung, Richtungswechsel, Kuppeln/Teilen, deterministischer Worker-Kern; Playwright-Bedienprüfung, Build, Typecheck, Lint.

## Abgrenzung

Kein Gleiseditor, keine Wirtschaft, keine Signalfahrstraßen und keine automatische Rangierplanung. Weichen werden manuell gestellt und bei Belegung gesperrt. Bewegung erfolgt konservativ und mit Rangiergeschwindigkeit. Ungültige Bewegungen verändern den Fahrzeugbestand nicht.
