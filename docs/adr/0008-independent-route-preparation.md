# ADR 0008 – Fahrstraßen unabhängig von Fahrzeugaufträgen vorbereiten

Status: angenommen, 2026-11-30.

Die bisherige Fahrstraßenbedienung erscheint nur bei einem vorgemerkten Lokauftrag. Der Spieler möchte Startsignal und Zielgleis schon vorher festlegen und den Fahrweg verriegeln.

Eine eigene `PreparedRoute` reserviert die Infrastruktur vom gerichteten Startsignal bis zum gewählten Haltepunkt im Zielgleis. Dafür wird weder ein Fahrzeug noch ein Fahrziel an einem Verband erzeugt. Die dauerhaft sichtbare Stellwerksbox zeigt Signal, Gleis und Haltepunkt. Manuell stellt der Spieler zuerst die Weichen; automatisch werden erforderliche Stellungen unter Sperrprüfung gestellt und bei Fehlern zurückgenommen. Die Vorbereitung erhält dieselben Belegungs-, Weichen-, Kreuzungs- und Reservierungskonfliktprüfungen wie Fahrzeugfahrstraßen. Signalhebel bleiben bedienbar.

Eine konkrete spätere Fahrt mit passender Betriebsart, Startsignal, Zielgleis und Gleisfolge übernimmt die Vorbereitung atomar. Ein abweichender Haltepunkt ist erlaubt, erfordert aber eine erneute Prüfung des gesamten tatsächlichen Fahrwegs. Scheitert diese Buchung, bleibt die Vorbereitung erhalten. Ohne Auftrag fährt kein Fahrzeug. Der Spieler kann eine Vorbereitung ausdrücklich auflösen.

Die Zulassung externer Besuchszüge unterscheidet eine gleichgerichtete vorbereitete Einfahrt vor dem Portalbereich von einer entgegen gerichteten oder das Portal belegenden Reservierung. So kann die T11 trotz vorbereiteter westlicher Einfahrt bis zum Einfahrsignal heranfahren, ohne einen geschützten Ausfahrweg zu belegen.

Format v8 speichert diese Reservierungen und rekonstruiert sie beim Laden. Bekannte v7-Stände erhalten eine leere Vorbereitungsliste; Positionen und aktive Fahrzeugfahrstraßen bleiben erhalten. Konflikte, doppelte Vorbereitungen und manipulierte Ressourcen werden abgewiesen.
