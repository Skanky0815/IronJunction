# ADR 0016 – Karte nur bei Bedarf zeichnen

Status: angenommen, 2026-12-03.

Die Browsertests liefen in GitHub Actions rund 4,7-mal langsamer als lokal, kurze Bedientests sogar 6- bis 8-mal (#145). Messung am gebauten Stand mit Software-WebGL (SwiftShader, wie in CI): Der GPU-Prozess des Browsers belegte im Leerlauf dauerhaft rund 11 CPU-Kerne, unabhängig von Pause, offenem Dialog oder ausgeblendeter Karte. Mit einem Bild pro Sekunde sank die Last auf etwa 1,3 Kerne. Ursache war, dass Pixi die gesamte Karte mit jedem Bild neu renderte und der Worker auch bei Pause alle 50 ms einen Snapshot schickte, der als neuer Zustand galt. Auf einem CI-Runner mit vier Kernen verdrängt das jede andere Arbeit; auf echten Geräten kostet es Akku.

Entscheidung:

- **Rendern bei Bedarf:** Das automatische Rendern des Pixi-Tickers ist abgeschaltet. Je Bild läuft weiter die günstige Aktualisierung in JavaScript; `app.render()` folgt nur, wenn sich die dynamische Ebene geändert hat, eine Signal- oder Kran-Animation läuft, die Kamera oder die Zeichenfläche sich ändert, spätestens aber jede Sekunde.
- **Sichtbarer Zustand statt Objektidentität:** Ob die dynamische Ebene neu gezeichnet wird, entscheidet ein Fingerabdruck der sichtbaren Zustandsteile ohne Uhrzeit. Während sich Fahrzeuge bewegen, ändert er sich mit jedem interpolierten Bild.
- **Worker bei Pause still:** Pausiert schickt der Worker nur nach Befehlen einen Snapshot; die Simulation selbst ändert sich dadurch nicht, da `tick` bei Pause ohnehin nichts tut.

Messung lokal (CI-Modus, ein Worker): Browserlast im Leerlauf 1.115 % → 123 %, pausiert 1.116 % → 107 %; alle 60 Browsertests 318 s → 215 s.

Verworfen: Bildrate nur in Tests begrenzen (verdeckt die Ursache und gilt nicht für Spieler) und Tests pauschal ins Grafik-Testgleis verschieben, ohne die gemeinsame Ursache zu beheben. Ein Herzschlag pro Sekunde fängt sichtbare Änderungen ab, die der Fingerabdruck nicht erfasst.
