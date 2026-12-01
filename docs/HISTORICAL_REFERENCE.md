# Historische Ausrichtung: Preußen um 1920

## Freigegebener Grafikstand, 1. Dezember 2026

Der Nutzer hat 19 konkrete Entwürfe freigegeben: **A03/A13 (T3), B04/B12 (G8.1), C02/C11 (T11), D02/D11 (offen), E03/E12 (G10), F03/F12 (II grün), G04/G12 (III braun), H02/H11 (IV grau), I03/J03/K03 (Stellwerk/Sägewerk/Schotterwerk)**. Sie werden als ausdrückliche, begrenzte Ausnahme zur prozeduralen Grafik verwendet. Die Kennungen und unveränderten Original-PNGs liegen in `outputs/asset-review/`, die Laufzeitkopien in `src/rendering/assets/`. `integration.json` dokumentiert die Zuordnung und Kalibrierung. Die übrigen Kartenbestandteile bleiben prozedural.

Die ausgewählten Kartenbilder sind schrägere Dachansichten; Seitenprofile erscheinen nur im Auswahlfenster. Quellen sind die vom Nutzer gelieferten Modellfotos: Roco T3, Rivarossi HR2807 G8.1, Fleischmann 807003 Drittklass-Abteilwagen sowie Brawa/KM1 G10. Direkte Bildlinks und vollständige Prompts stehen im Abnahmepaket. Zusätzlich belegt die [Museumseisenbahn Minden](https://www.museumseisenbahn-minden.de/dampflokomotiven/) die Achsfolge 1'C n2t der T11 und ihr [Preußenzug](https://www.museumseisenbahn-minden.de/der-preussenzug/) die Klassenfarben. Die unten genannten Museumsquellen bleiben die fachliche Orientierung. Modellfotos und generierte Bilder ersetzen keine vermessenen Originalzeichnungen.

Pufferflächen definieren den Längenmaßstab; Kupplungsmittellinie, Kupplungsspitzen und O-Wagen-Boden wurden an genau den freigegebenen PNGs neu gemessen. Bestehende Fahrzeuglängen (8,591 / 18,29 / 11,19 / 8,5 / 9,6 / 12 m) und Simulationspositionen bleiben maßgebend. Bilder drehen mit der lokalen Gleispose, Kupplungslinien verbinden die benachbarten Fahrzeugenden. Dachflächen erhalten einen passenden Auswahlbereich. Offene Ladung wird innerhalb der gemessenen Bodenöffnung aus dem Snapshot gezeichnet; die Grafik erzeugt keine neuen Warenarten.

Bewusste Vereinfachungen: feste, mitdrehende Bildbeleuchtung und sichtbare Seitenflächen; keine vollständige richtungsabhängige 3D-Neuprojektion oder maßstäbliche Achs-/Gestängeanimation. Die G8.1 mit Tender bleibt das bestehende einzelne Simulationsfahrzeug. II/III/IV erhalten auf Nutzerwunsch dieselbe äußere Wagenbauform, einschließlich Bremserhaus und hellem Oberlichtdach; tatsächliche Klassenunterschiede im Innenraum werden nicht rekonstruiert. Neue Personenzüge bestehen aus je einem Wagen II/III/IV, vorhandene Spielstände behalten ihre bisherigen Klassen. Gebäude sind freie Epochenentwürfe und werden in die bestehenden Kartenflächen eingepasst. Der G10 besitzt in diesem Satz eine geschlossene Tür; offene Tür/Kisten bleiben eine ältere separate Studie.

Als zusätzliche Stilalternative liegt unter `outputs/top-down-study-2026-12-01/` eine generierte Dach-/Planansicht der fiktiven Fabrikbahn. Sie verwendet die bereits genannten Fahrzeugtypen und die ursprüngliche Materialreferenz; Gleislage, Gebäude und Fahrzeugdetails sind keine vermessene Rekonstruktion.

## Konstruiertes Fahrzeugset C

Das neue Paket unter `outputs/vehicle-set-C-constructed/` ersetzt für die technische Passprobe die frei interpretierten Räder, Ladeböden, Puffer und Kupplungen der Bildstudien durch gemeinsame metrische Geometrie. O-Wagen: leer, Kohle, Zuckerrüben und Kies. A2/G10: Tür geschlossen oder mit sichtbaren Kisten geöffnet, jeweils mit Bremserhaus. Die T3 bleibt nach Nutzerrückmeldung ausdrücklich ein noch nicht vorbildgerechtes Testmodell. [Quellen, Konstruktionsmaße und bewusste Vereinfachungen](../outputs/vehicle-set-C-constructed/NOTES.md) sind getrennt dokumentiert. Das Set ist nicht in den Spielrenderer eingebaut.

## Separater Fahrzeug-Grafiktest

Ein leerer offener Holzwandwagen ergänzt das Detailset in Perspektive C. Bauart- und Maßannahmen der A1-orientierten Studie sind in den Begleitnotizen festgehalten.

Die gewählte Perspektive C wurde anschließend auf neue Detailstudien der T3 und eines A2/G10 mit obenliegendem Bremserhaus übertragen. [Quellen und bewusste Annahmen dieser Varianten](../outputs/vehicle-art-study-2026-11-30/perspective-C-detailed/NOTES.md) sind gesondert dokumentiert; insbesondere die konkrete Kabinengeometrie ist noch nicht vermessen.

Die vom Nutzer angeforderten Gestaltungsstudien unter `outputs/vehicle-art-study-2026-11-30/` umfassen T3, offenen Wagen, A2 und fünf vereinfachte Seitenansichten des offenen Wagens mit flacheren Kamerazielen. [Quellen, Prompts und Grenzen](../outputs/vehicle-art-study-2026-11-30/NOTES.md) sind dort dokumentiert. Die Studien sind noch nicht metrisch kalibrierte Spielsprites und keine exakten historischen Rekonstruktionen. Diese älteren Studien werden nicht geladen; der aktuell freigegebene Grafikstand ist oben beschrieben.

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

### Grafikmaßstab und Laternen (0.15)

Die freigegebenen Rasterbilder bleiben unverändert. Stellwerksbilder sind auf 12 m Breite begrenzt, Industriehallen auf 22–42 m; diese Spielmaße sind plausible Näherungen und keine vermessenen Vorbildbauten. Horizontal gespiegelte Westansichten erhalten die Dachlage über dem Fahrwerk; asymmetrische Anbauteile werden dabei bewusst mitgespiegelt. Loklaternen folgen der tatsächlichen Betriebsart: zwei warme Lichtpunkte am fahrtrichtungsseitigen Lokende bei Zugfahrt, beim Rangieren je einer an beiden Lokenden auf der in Fahrtrichtung rechten Seite. Das ist die gewünschte vereinfachte Spielanzeige, kein vollständiger Nachbau historischer Signalvorschriften; auch bei geschobenen Zügen werden keine automatisch erfundenen Spitzenlaternen an Wagen ergänzt.

Radlage 0.15.1: Die nahe Radaufstandslinie wird anhand der Bildpixel auf die nahe Schiene der Regelspur (1,435 m) ausgerichtet. Wegen der gemalten Perspektive ist dies eine visuelle Kalibrierung, keine dreidimensionale Achsrekonstruktion. Der freigegebene O-Wagen bleibt unverändert.

F und SpO bilden im Spiel eine kombinierte Haupt-/Rangiersignalstelle mit getrennten Hebeln. Die Rangierfreigabe bleibt eigenständig; für Zugfahrten entscheidet die gesicherte Hauptsignalfreigabe. Die Darstellung mit zwei zehn Meter voneinander entfernten Signalobjekten sowie die Kopplung ihrer Fahrtbilder sind spielerische Vereinfachungen, keine vollständige Rekonstruktion historischer Signalabhängigkeiten.

Pufferkontakt 0.15.2: Die Simulation behält den bestehenden Kupplungsspielraum von 1 m. Für die Spielgrafik wird die Bildbreite ausschließlich an gekuppelten Enden um je 0,5 m erweitert; dadurch liegen die sichtbaren Puffer im geraden Gleis aneinander. Der senkrechte Bildmaßstab bleibt erhalten. Dies ist eine bewusste grafische Vereinfachung; Kurven besitzen weiterhin keine einzeln beweglichen Pufferteller.

Vv verwendet dieselbe zweibegriffige Formvorsignal-Darstellung wie Vn und folgt V automatisch. Sein Abstand von 200 m ist dem kompakten Westzulauf geschuldet. SpS/SpM stehen außerhalb der geometrischen Weichenfreihaltebereiche; der Abstand von fünf Metern zwischen F und SpO entspricht der stilisierten Signalstelle A/SpW.

Baumbestand (0.15.3): Die freigegebenen generierten Kronen von Stieleiche, Linde und Gemeiner Fichte werden als orthografische Draufsicht mit Licht von links oben verwendet. Spiel-Kronendurchmesser 9/7/5 m mit ±20 % Größenvariation; keine botanisch vermessenen Einzelbäume. Die Mischung ist dekorativ und bildet keine historische Pflanzkartierung ab. Neue Wagen besitzen unterschiedliche, deterministisch gewählte Endausrichtungen; dadurch stehen Bremserhäuser im Zugverband nicht alle an derselben Seite. Vorhandene Ausrichtungen bleiben gespeichert.

Schräge Baumansichten 0.15.4: Auf Wunsch ersetzen die ursprünglichen schrägen Eichen-, Linden- und Fichtenbilder die reinen Kronen-Draufsichten. Der jeweilige Stammfuß ist der Kartenanker; die Baumstandorte werden nach ihrer Tiefe gezeichnet. Die Perspektive ist eine bewusste gestalterische Näherung an die übrigen leicht schrägen Spielgrafiken. Dichte und Artenmischung dienen der Landschaftsgestaltung, ohne historische Pflanzbestände zu behaupten.

Zusammenhängende Wälder 0.15.5: Die freigegebenen Waldgruppen W01–W04 ergänzen die schrägen Einzelbäume. Ihre Spielbreiten betragen ca. 42–50 m, die Tiefen ca. 9–25 m, jeweils mit kleiner Größenvariation. Überlappungen und Waldränder verbergen die wiederholten Bildgrenzen; es sind keine mathematisch nahtlosen Kacheln. Die Landschaft bleibt eine bewusste grafische Vereinfachung ohne historisch kartierten Baumbestand. Die Original-PNGs werden unverändert verwendet.

## Blöcke, Gleisfreimeldung und Fahrstraßenauflösung (#16, #1, #21)

Mechanische Stellwerke preußischer Bauart besaßen um 1920 in der Regel keine elektrische Gleisfreimeldung und kein ausgeleuchtetes Gleisbild; der Wärter prüfte das Freisein der Gleise durch Hinsehen und Zugschlussbeobachtung. Die Blöcke (begrenzt durch Hauptsignale und Grenzzeichen), die Freimeldelampen in der Kopfzeile der Hebelbank und die blockbasierte Freiprüfung für Zugfahrstraßen sind deshalb bewusste Spielvereinfachungen, die diese Beobachtung ersetzen. Ebenso ist die Ausdehnung eines Weichenbereichs bis an ein höchstens 5 m hinter dem Grenzzeichen stehendes Hauptsignal eine Vereinfachung der Isolierstoß-Anordnung. Dass eine befahrene Fahrstraße im manuellen Stellwerk bis zur Auflösung durch den Spieler festgelegt bleibt, lehnt sich an die von Hand aufzulösende Fahrstraßenfestlegung an; Blockfelder und ihre elektrische Abhängigkeit werden nicht nachgebildet.

## Halttafeln, Rangierhalttafeln und Prellböcke (#22)

Die Tafelformen lehnen sich an spätere Signale der Deutschen Bundesbahn an (Halttafel mit „H“, Rangierhalttafel Ra 10 mit schwarzem Halbkreis, Schutzhaltsignal Sh 2 am Prellbock). Für preußische Bahnhöfe um 1920 sind Haltepunkte und Rangiergrenzen in dieser einheitlichen Form nicht belegt; sie wurden häufig örtlich angeordnet oder durch Merkzeichen und Dienstanweisungen geregelt. Die Tafeln sind daher eine bewusste Spielvereinfachung, die Haltepunkte und Rangiergrenzen sichtbar macht.

## Streckenblock, Erlaubnis und Rückblock (#2)

Der eingleisige Streckenblock mit Erlaubnisfeld und Rückblock ist dem Felderblock preußischer Strecken nachempfunden: Nur der Bahnhof mit der Erlaubnis darf Züge auf die Strecke lassen, und die Strecke bleibt bis zur Rückblockung durch den Nachbarbahnhof gesperrt. Vereinfacht sind die feste Fahrzeit von 3 Betriebsminuten bis zum Nachbarbahnhof, die stets erteilte Erlaubnis des simulierten Nachbarn und das Fehlen von Blockfeldern, Blockinduktor und Zugmeldeverfahren.

## Blockstelle und selbsttätige Blocksignale (#13)

Preußische Strecken um 1920 wurden mit Felderblock und besetzten Blockstellen in Raumabschnitte geteilt; selbsttätige Blocksignale mit Gleisstromkreisen setzten sich in Deutschland erst später durch. Der Selbstblock der Blockstelle Bk ist daher eine bewusste spielerische Vereinfachung. Die Bedienung von Hand entspricht eher der historischen Blockstelle, jedoch ohne Blockfelder und Zugmeldungen. Die Blocksignale sind einflügelige Formsignale mit Formvorsignal im gleichen verkürzten Abstand wie Vn (250 m statt des Regelbremswegs).

## Flankenschutz und Zustimmung (#3)

Mechanische Stellwerke sicherten Flanken über Schutzweichen und Gleissperrsignale in den Fahrstraßenverschlüssen; Fahrten über Stellwerksgrenzen erforderten die Zustimmung des Nachbarstellwerks (Zustimmungsabhängigkeit, häufig über Blockfelder). Im Spiel werden Schutzelemente automatisch im Nahbereich ermittelt, und die Zustimmung gilt als erteilt, solange das Element nicht widersprüchlich beansprucht ist; Zustimmungsfelder und Blockinduktoren werden nicht nachgebildet.
