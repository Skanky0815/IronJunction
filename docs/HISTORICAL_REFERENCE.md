# Historische Ausrichtung: Preußen um 1920

## Separater Fahrzeug-Grafiktest

Ein leerer offener Holzwandwagen ergänzt das Detailset in Perspektive C. Bauart- und Maßannahmen der A1-orientierten Studie sind in den Begleitnotizen festgehalten.

Die gewählte Perspektive C wurde anschließend auf neue Detailstudien der T3 und eines A2/G10 mit obenliegendem Bremserhaus übertragen. [Quellen und bewusste Annahmen dieser Varianten](../outputs/vehicle-art-study-2026-11-30/perspective-C-detailed/NOTES.md) sind gesondert dokumentiert; insbesondere die konkrete Kabinengeometrie ist noch nicht vermessen.

Die vom Nutzer angeforderten Gestaltungsstudien unter `outputs/vehicle-art-study-2026-11-30/` umfassen T3, offenen Wagen, A2 und fünf vereinfachte Seitenansichten des offenen Wagens mit flacheren Kamerazielen. [Quellen, Prompts und Grenzen](../outputs/vehicle-art-study-2026-11-30/NOTES.md) sind dort dokumentiert. Die Studien sind noch nicht metrisch kalibrierte Spielsprites und keine exakten historischen Rekonstruktionen. Die Laufzeitgrafik bleibt prozedural.

Das Szenario ist historisch angelehnt, kein maßstäblicher Nachbau eines bestimmten Bahnhofs oder vollständiges historisches Betriebsregelwerk. Fahrzeugnummern und Falkenried sind fiktiv. Die Oberfläche bleibt eine moderne Betriebsleitansicht.

## Fahrzeuge

Die Tenderlok folgt einer späten preußischen T3-Ausführung. Als Referenz dienen die vom [Eisenbahnmuseum Neustadt veröffentlichten Daten](https://eisenbahnmuseum-neustadt.de/liste-der-fahrzeuge/): 8,591 m Länge, 32 t Dienstmasse, 290 PS und 40 km/h. Im Spiel werden daraus 213 kW. Anfahrzugkraft, Abrufgrad und Betriebskosten sind Spielparameter, keine rekonstruierten Messwerte. Die Vorratsanzeige führt Kohle in kg; Kohle und Wasser werden in einem einfachen entfernungsabhängigen Spielmodell verbraucht. 1000 kg Kohle, 4000 l Wasser sowie Dienstzeiten und Verschleiß sind gewählte Spielparameter, keine rekonstruierten Vorrats-/Werkstattdaten. Kessel, Feuerung und Dampfdruck sind noch nicht simuliert.

Der Wagenpark besteht aus drei kurzen offenen Wagen und drei gedeckten Verbandswagen. Die gedeckte Bauart orientiert sich am [beim FHWE beschriebenen A2-/G10-Wagen](https://www.fhwe.de/zuzzz/fhwe_gueterzug.html), dessen Entstehung und Abmessungen in die gewählte Epoche passen. Die [Darstellung des DB Museums zum preußischen Gml](https://dbmuseum.de/nuernberg/fahrzeuge/gml-11-430) erläutert den Übergang von preußischen Wagen zu Verbandsbauarten. Einzelne Gewichte, die gemeinsame Kapazität von 15 t und die offene Wagenvariante sind vereinfachte repräsentative Spielwerte. Gleis 2, 3 und 4 sind als Übergabe I/II/III in einer beidseitigen Gleisharfe angelegt und erhalten ein gemeinsames einflügeliges Ausfahrsignal P hinter dem Ostkopf, ergänzt durch örtliche Gleissperrsignale. Diese Anordnung ist eine fiktive Betriebsstellenplanung.

Die zusätzliche G8.1 orientiert sich an einer preußischen Schlepptender-Güterzuglok mit vier Kuppelachsen. Der [DGEG-Fahrzeugeintrag zu 55 3345](https://dgeg.de/0-7-55-3345) belegt die Herkunft als G8.1, Baujahr 1915 und Bezeichnung Cassel 5159 sowie den preußischen Tender 3 T 16,5. Die Spielgrafik ist ein prozeduraler Entwurf. 18,29 m Gesamtlänge, 113 t Gesamtmasse mit Tender, 927 kW, 183 kN, 55 km/h sowie Kohle-/Wasservorräte sind repräsentative Spielparameter, kein vermessener Nachbau des Museumsfahrzeugs. Fahrzeugnummern der Besuchswagen sind fiktiv. Die automatische Anforderung, Fahrstraßenbedienung und Fertigmeldung sind moderne Spielbedienung, kein rekonstruiertes historisches Übergabeverfahren.

Es werden keine späteren UIC-Nummern oder modernen Eanos/Rns-Wagen mehr verwendet.

## Signalbilder

Die Tagsignale orientieren sich an der [Eisenbahn-Signalordnung von 1907 als digitalisiertem Primärtext](https://de.wikisource.org/wiki/Bekanntmachung,_betreffend_die_Eisenbahn-Signalordnung): Signal 7 zeigt Halt, Signal 8a freie Fahrt im durchgehenden Gleis und 8b Fahrt in einen Abzweig mit zwei gehobenen Flügeln. Die Wegesignalisierung ist keine moderne pauschale Geschwindigkeitsanzeige. Die zeitgenössische Darstellung von [Hoogen in Rölls Enzyklopädie des Eisenbahnwesens, Ausgabe 1912–1923](https://eisenbahnwesens.de-academic.com/2390/Signalwesen) beschreibt außerdem Gleissperrsignale 14/14a. Die hier verwendete weiße Scheibe mit beweglichem schwarzem Balken ist eine vereinfachte Darstellung der späteren preußisch geprägten Form.

Das Spiel zeigt Tagsignale; keine späteren Lichtsignalbilder oder modernen Mastschilder. Mast, Flügel, Laternenkörper, Gleissperrscheibe und Signalhebel sind prozedural gezeichnet. Konkrete Baujahrvarianten und die Vollständigkeit historischer Musterblätter sind nicht zugesichert.

## Vereinfachte Signalbedienung

Ein Signalhebel fordert Freigabe an oder hält das Signal gesperrt. Freigabe allein stellt das Signal nicht auf Fahrt: Erst eine konfliktfrei reservierte Durchfahrt erzeugt die zugehörige Formstellung. Nach Vorbeifahrt der Spitze fällt das Signal zurück, während Hebel und Fahrweg bis zur manuellen Auflösung verriegelt bleiben. Der Bedienablauf lautet Fahrziel → Festlegen → Start → manuelles Auflösen. Eine festgelegte Fahrstraße kann vor Abfahrt zurückgenommen werden; während der Fahrt nicht. Bei angefordertem Halt wird eine neue Durchfahrt abgewiesen; ein Ziel vor dem Signal bleibt möglich. Eine bestehende Durchfahrterlaubnis lässt sich während der Verriegelung nicht wegnehmen.

Zug- und Rangierfahrten sind getrennte Betriebsarten: Beim Rangieren bleiben Hauptsignale auf Halt, während die gerichteten Gleissperrsignale den reservierten Rangierweg freigeben. Zugfahrten benötigen die Hauptsignalerlaubnisse und einen freien Fahrweg. Diese Umsetzung erfüllt die gewünschte Spielbedienung; sie ist keine vollständige Rekonstruktion historischer Rangierzustimmungen oder der Gültigkeit aller Signalvarianten. Flankenschutz und das mechanische Verschlussregister bleiben unvollständig. Bahnsteig, Wasserkräne und Lokschuppen sind prozedurale, frei entworfene Anlagen der Epoche, keine maßstäblichen Bauzeichnungen.

## Gleisbauteile

Zungen, Herzstück, Flügelschienen und Radlenker bilden getrennte konstruktive Aufgaben. Als Orientierung für die Bauteile dienen die [Herstellerbeschreibung der Weichensysteme](https://www.voestalpine.com/railway-systems/en/company/news/turnout-systems-the-systemic-backbone-of-modern-railway-networks/) und die [Beschreibung des Herzstückbereichs](https://www.voestalpine.com/railway-systems/en/products/turnout-systems/intelligent-turnout/crossing-area-monitoring/) von voestalpine. Die gezeichneten Bauteile sind geometrisch aus den Gleisen abgeleitet, keine Kopie eines geschützten Konstruktionsplans.

Spurweite: 1,435 m. Projektinterne Radiusgrenzen: 190 m im Bahnhof und 100 m in den Industrieanschlüssen; das sind gewählte Prototypgrenzen, keine Aussage über eine allgemeingültige historische Vorschrift. Es gibt noch keine Klothoiden oder Überhöhung. Die Bahnhofsbögen werden aus Kreisbogennäherungen und Geraden aufgebaut.

## Bedienbezeichnungen und Animation

Zusätzlich zu den historischen Nummern zeigt die Oberfläche auf Wunsch die vertrauten Zuordnungen Hp 0, Hp 1 und Hp 2. Die historische abzweigbezogene Bedeutung von Signal 8b wird dadurch nicht zu einer pauschalen modernen Geschwindigkeitsvorgabe. Die Weichenlaternen stellen den geraden Strang als weißes Rechteck und den abzweigenden Strang von der Spitze als Pfeil dar; die Rückseite ist durch eine weiße Scheibe angedeutet. Signalflügel und Sperrscheiben werden zwischen ihren aus der Simulation abgeleiteten Stellungen animiert.

## Ladearbeiten und Bedienung (0.6)

Schotter in offenen Wagen, Holz bzw. Stückgut in gedeckten Wagen bilden vereinfachte Spielaufträge. Ladungsmassen von 15 t Schotter, 12 t Holz und 8 t Stückgut sowie Lade-/Entladezeiten von 90/120/60 s sind Spielparameter. Sie beanspruchen keine Rekonstruktion historischer Ladeverfahren oder Frachttarife. Leer- und Ladungsmasse werden getrennt geführt; das Bremsmodell bleibt vereinfacht konstant.

Die Wahl eines automatischen Stellwerks ist eine moderne Bedienhilfe innerhalb der historischen Darstellung. Der manuelle Modus bleibt eine schematische Hebelbedienung mit reservierten Fahrwegen, kein vollständiger Nachbau eines Verschlussregisters. Der Halt fünf Meter vor dem Einfahrsignal ist eine gewählte Sicherheitsmarge des Prototyps.

## T11, Personenwagen und Grenzzeichen (0.7)

Die [Stacja Muzeum: OKi1-28 / preußische T11](https://stacjamuzeum.pl/tabor/lokomotywa-parowa-oki1-28-2/) nennt 1903–1910, 1’C, 80 km/h, 62,6 t und 11,190 m sowie 7,4 m³ Wasser und 2,5 t Kohle. Diese Eckdaten dienen der T11. Leistung 500 kW und Zugkraft 110 kN sind vereinfachte Spielparameter.

Die drei grünen Abteilwagen orientieren sich allgemein an [preußischen Abteilwagen der Bauarten 1905 bei Zander-Heba](https://zander-heba.de/Eisenbahnwagen/Preussen/Personenwagen/Abteilwagen/Abteilwagen-Bauarten-1905). 12 m Länge, 17 t Leermasse und 3 t Reisende sind stilisierte Spielwerte, keine Rekonstruktion einer konkreten Zeichnung. Die rot-weißen Grenzzeichen werden aus der spielinternen Lichtraumtrennung abgeleitet. Form, Maßstab und die mechanische Sicherungslogik bleiben vereinfachte Darstellungen; kein vollständig rekonstruiertes Regelwerk von 1920.

## Formvorsignal Vn

Vn verwendet für die Darstellung um 1920 eine zweibegriffige, klappbare gelbe Scheibe mit schwarz-weißem Rand, schräg angeordneten gelben/grünen Laternen und weißer Kennzeichnungstafel mit schwarzem Kreuz. Die waagerecht geklappte Scheibe kündigt Fahrt an, auch bei Hp 2 am Hauptsignal; ein späterer dreibegriffiger Zusatzflügel wird nicht dargestellt. Es folgt automatisch N und hat keinen Bedienhebel. Der Abstand von 250 m ist eine Vereinfachung des kompakten Spielplans.

Zeitgenössische Quelle: P. Wücke, Organ für die Fortschritte des Eisenbahnwesens, Heft 4, 15. Februar 1920, Beschreibung bestehender Vorsignale und davon zu unterscheidende Änderungsvorschläge: https://ekeving.se/ext/Organ/1920/04.pdf.

Die gestaffelte östliche Einfahrt nutzt das vorhandene zweiflügelige F vor W04 als innere Einfahrt, während N einflügelig Hp 0 / Hp 1 zeigt. Ai und Fo erteilen getrennte Fahrwegfreigaben. Historische Bahnhofsabstände, Blockabhängigkeiten und Vorsignalisierung von F sind damit noch nicht vollständig rekonstruiert.

SpI verwendet dieselbe stilisierte preußische Gleissperrsignal-Darstellung wie die übrigen Rangiersignale. Es steht vor dem spielinternen Freihaltebereich von W05 und schützt in Richtung Industrie die tatsächlich reservierte Fahrt. Die getrennte Bedienung durch Ai bildet keine vollständige historische Zustimmungs- oder Blockanlage nach.
