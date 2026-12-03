# Statische Tafeln – Grafikentwurf

Die gemeinsame Abnahme im Asset-Lab unter `?setup=boards` zeigt drei Bauarten jeweils von vorn und hinten: A01/A02 H-Halttafel, B01/B02 Rangierhalttafel, C01/C02 rote Haltscheibe. Die Matrix ist ausdrücklich vierfach vergrößert; Einzelobjekte haben ihren metrischen Maßstab. Pfosten, Halter, Schild und Fuß besitzen stabile Bauteilkennungen und lokale Anker. Vorderseitenzeichen werden geometrisch mitprojiziert; Rückseiten wiederholen keine gespiegelten Buchstaben. Die Projektion entspricht dem Wasserkran, ohne Bodenschatten oder Animation.

Die Einzelobjekte sind über „Tafeln · Entwurf“ suchbar. „Grafik als WebP speichern“ exportiert die ausgewählte Ausrichtung mit transparentem Hintergrund bei 64 px/m und mindestens zwei Pixeln Rand (rund 3 cm), unabhängig vom Lab-Zoom. Der Dateiname nennt Bauart, Winkel und Maßstab. Das Exportbild umfasst den ganzen Pfosten; der Bodenanker liegt bei lokaler Modellkoordinate (0,0,0). Der Baukasten bleibt die maßgebende Quelle; eingebrannte Vorschaubilder sind keine zweite Fahrzeug-/Ankerdefinition.

Dies ist die Grafikabnahme. Die vorhandenen Kartenzeichen und ihre Spielregeln bleiben bis zur Übernahme des Entwurfs unverändert; insbesondere gibt die sichtbare Haltscheibe keine neue Betriebsfreigabe. Der Prellbock selbst gehört zur späteren Übernahme von #139. Die drei Entwürfe gehören zu #137, #138 und #139, diese Issues sind damit noch nicht vollständig erledigt.

## Quellen und Grenzen

- [Signalordnung 1907, Signal 6](<https://de.wikisource.org/wiki/Bekanntmachung,_betreffend_die_Eisenbahn-Signalordnung#Signal_6_(Haltsignal).>): rotes Rechteck mit weißem Rand als Signal 6 b „Haltscheibe“. „Sh 2“ ist die heutige Vergleichsbezeichnung. Eine bestimmte feste Montage am konkreten preußischen Prellbock ist damit nicht nachgewiesen.
- [DB InfraGO, Signalbuch 2024](https://www.dbinfrago.com/resource/blob/12595632/319305675bc9fb23f75221e1d647a172/Ril-301-NBN-2024-data.pdf#page=168): moderne H-Tafel als Vergleich; kein Beleg für eine KPEV-Normalform.
- [Beutha, Ne5 SDB R1510](https://portal.sw-beutha.de/c/schienenverkehr/p/SDB%20R%201510): moderne Maßangabe 500 × 350 mm und zwei Haltebügel. Hier als 350 mm breite, 500 mm hohe Tafel umgesetzt.
- [Beutha-Katalog 2024, Seite 19 und 31](https://www.sw-beutha.de/wp-content/uploads/2025/06/SWB_Katalog_Streckenbeschilderung_Bahn_2024.pdf#page=19): moderne Vergleichsmaße für Ra10 und Haltscheibe; keine preußischen Normalzeichnungen. Der Entwurf verwendet 350 × 500 mm für die Rangierhalttafel und 550 × 440 mm für die Haltscheibe.
- [Signalbuch 1935, Wiedergabe](https://www.bahnstatistik.de/Signalbuecher/SB-DRG_1935.pdf#page=42): spätere Rangierhalttafel K10 mit gerundetem oberen Umriss und Aufschrift. Der bisherige schwarze Halbkreis auf einer rechteckigen Tafel ist kein Nachweis dieser Form.

H-Tafel und Rangierhalttafel bleiben bewusste Spielvereinfachungen für 1900–1920. Die neue gerundete Rangiertafel trägt „HALT / FÜR / RANGIERFAHRTEN“ in vereinfachter geometrischer Schrift. Das ist keine vermessene historische Typografie. Pfostenhöhe (2,50 m, Haltscheibe 1,25 m), 8 × 8 cm Pfostenquerschnitt, Material, Fuß, Halter, Rückseite und Alterung sind Gestaltungsannahmen. Es wurden nur Formreferenzen verwendet, keine fremden Bilder übernommen.

## Handbuch

Das Kapitel „Stellwerk“, Abschnitt „Gleismarker“, verwendet Detailausschnitte derselben Tafelgeometrie statt der alten SVG-Tafelzeichnungen. Die kleinen eigenen UI-WebPs unter `assets/handbook` sind mit 256 px/m erzeugt und auf die Schildfläche mit kurzem Pfostenstück begrenzt; diese Illustrationen werden nicht als Kartenbilder geladen. Bei fehlenden Bildern zeigen klare SVG-Zeichen weiterhin H, HALT und die rote Haltscheibe.
