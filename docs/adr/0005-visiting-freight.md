# ADR 0005: G8.1-Übergabedienst und Entfernung der Werkskreuzung

Status: angenommen · 30. November 2026

Der Nutzer wünscht eine G8.1, die Wagen bringt und den fertig zusammengestellten Zug mitnimmt. Zusätzlich soll die kreuzende Werksverbindung entfallen und sollen die Stellwerke näher an ihren Gleisen stehen.

Die neue Seite Übergabe fordert einen einmaligen Liefer-/Abholzyklus an. Eine feste Besuchsflotte mit eigenen persistenten IDs erscheint am äußeren Streckenrand bei Lindenau. Die G8.1 liefert sechs Wagen nach Übergabe III, kuppelt ab, räumt den Westkopf und setzt über die gerade Durchfahrt zur östlichen Strecke um. Die T3 bedient den Bahnhof; ein unbespannter Wagenzug kann auf einem freien Übergabegleis zur Abholung gemeldet werden. Beladung ist noch kein Bestandteil der Fertigprüfung. Die G8.1 kuppelt über den regulären Kuppelhalt und zieht den Zug nach Lindenau.

Der Fahrer verwendet dieselben Commands, Bewegungsberechnung und Sicherungsprüfungen wie die T3. Er erwirbt keine Sonderrechte an Gleisen oder Signalen. Bei Belegung, fremder Fahrstraße oder Haltanforderung wartet er und nennt den Grund. Die automatische Bedienung löst ihre Fahrstraße erst nach Stillstand auf. Spielerbefehle dürfen den automatischen Verband und gemeldete Wagenzüge nicht übernehmen oder verändern. Fremde Fahrzeuge im Abholgleis verhindern das Heranfahren; automatisches Kuppeln eines fremden Verbands wird dadurch vermieden.

Sägewerk und Schotterwerk enden nun als getrennte Anschlussgleise. Die allgemeine Kreuzungsimplementierung bleibt für spätere Infrastruktur erhalten und wird an archivierten Netzen geprüft. Die vier Stellwerkspositionen wurden neben ihre Gleisgruppen versetzt.

Format v5 speichert Besuchsflotte, Phasen, Versuchstakt und Fertigmeldung. Bekannte v4-Stände werden ohne Positionsänderung und mit neu konstruierten Sicherungsressourcen übernommen. Verwendet ein gespeicherter Verband die entfernte Werksverbindung im Pfad, wird er mit Erklärung abgewiesen; der gespeicherte Originalstand bleibt erhalten. Das äußere Streckenende hält abgefahrene Fahrzeuge weiterhin vor, statt IDs oder Fahrzeuge zu löschen.
