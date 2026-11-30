# ADR 0001: Autoritative Simulation und Pfadkoordinaten

Status: angenommen; Fahrdynamik und Speicherformat durch ADR 0002 weiterentwickelt

Die reine TypeScript-Simulation besitzt den gesamten Spielzustand. Ein Web Worker verarbeitet Commands und schreitet in festen 50-ms-Schritten voran. React und PixiJS erhalten ausschließlich strukturierte Snapshots. Es gibt keine DOM-Abhängigkeit im Simulationsmodul.

Ein Verband besitzt einen gerichteten Pfad aus Gleiskanten und eine Spitzenkoordinate. Fahrzeugmittelpunkte und Belegungsintervalle werden anhand der tatsächlichen Längen abgeleitet. Bereits durchfahrene Kanten bleiben erhalten, bis der ganze Verband sie verlassen hat. Dadurch bestimmt die gespeicherte Route auch bei einer Weichenfahrt den Lauf jedes Wagens. Ein Richtungswechsel kehrt Pfad und Fahrzeugreihenfolge um; Fahrzeug-IDs und Weltpositionen bleiben erhalten.

Topologie und Bézier-Geometrie sind getrennt. Bogenlängentabellen bilden metrische Koordinaten auf die Kurven ab. Weichenübergänge erlauben nur Stamm ↔ aktiver Zweig. Belegte Weichen sind nicht stellbar. Belegung wird aus allen Fahrzeugintervallen und einem kleinen Sicherheitsabstand ermittelt.

Vereinfachungen: keine Federpufferphysik, keine Entgleisungen, keine Steigungen, konstante Rangiergeschwindigkeit mit sofortigem Halt. Speicherformat v1 enthält Zustand, Seed und Simulationszeit. Künftige Formate benötigen explizite Migrationen.

Die ursprünglichen Vereinfachungen der konstanten Geschwindigkeit und sofortigen Normalhalte sind seit Version 0.2.0 aufgehoben. ADR 0002 beschreibt Beschleunigung, Bremsweg, Reservierungen und die explizite Migration zu Speicherformat v2.
