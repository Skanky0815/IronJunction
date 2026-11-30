# ADR 0010 – Getrennte Bahnsteig- und Gruppenausfahrsignale

Status: angenommen, 2026-11-30.

Das bisherige Gruppensignal P steht hinter der Zusammenführung von Übergabegruppe und Hauptgleis. Dadurch betrifft es auch Fahrten über das Bahnsteiggleis. Die westliche Gruppe besitzt bisher kein eigenes Gruppenausfahrsignal.

P wird auf das gemeinsame Harfengleis cd2 vor W04 versetzt. Q ergänzt die westliche Gruppenausfahrt auf ab vor W01. Das Bahnsteiggleis erhält auf g1 eigene Signale P1/Q1 nach Osten/Westen. Die Standorte liegen jeweils drei Meter außerhalb der geometrischen Freimeldegrenze der Einmündungsweiche. Damit ordnet die bestehende gerichtete Fahrweglogik die Hauptsignalerlaubnisse eindeutig der jeweiligen Gleisgruppe zu. Rangierfahrten beachten weiterhin ausschließlich ihre gerichteten Gleissperrsignale.

Format v10 validiert bekannte v1–v9-Stände zunächst gegen das bisherige Signalprofil und rekonstruiert anschließend die Sicherungsressourcen für die neuen Standorte. Fahrzeugpositionen bleiben erhalten. Eine alte Vorbereitung vom versetzten P wird mit Betriebsmeldung aufgehoben, weil ihr Beginn und Sicherungsbereich verschoben wurden. Ein wartendes oder bereits anfahrendes Fahrzeug behält sein eigentliches Ziel; die alte Annäherung wird gegebenenfalls regulär zu Ende gebremst und anschließend neu geprüft.

Verifikation umfasst beide Bahnsteigausfahrten, beide Gruppenausfahrten aus allen drei Übergabegleisen, Halt und Weiterfahrt vor den versetzten Signalen sowie gespeicherte v9-Warteaufträge und Vorbereitungen.
