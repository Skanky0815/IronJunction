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

## Räumlicher G10-Entwurf im Lab

Der in Lab und Spielwelt verwendete G10-Baukasten orientiert sich an 9,60 m Länge über Puffer und 4,50 m Achsstand nach dem [VVM-Datensatz](https://vvm-museumsbahn.de/?id=vv-C321). Die [Almetalbahn](https://www.almetalbahn-online.de/?page_id=777) beschreibt A2-Wagen ab 1910 und die erst 1938 hinzugefügten Diagonalverstärkungen; diese fehlen am Entwurf. Die erhaltenen Referenzwagen stammen von 1922 und belegen keine konkrete KPEV-Beschriftung. Die Lab-Varianten verwenden 9,60 m mit und 9,30 m ohne Bremserhaus. Kastenabschluss und Aufstiegsgeometrie bleiben angenähert; die kompakte Bremserhausvariante bildet die belegte Laderaumlänge noch nicht maßstäblich ab. Maße, Quellen, angenommene Details und die Abweichung zur bisherigen Kataloglänge sind in [G10-Baukasten](art/G10_BAUKASTEN.md) dokumentiert.

## Omk-Holzbauart im Lab

Der Omk-Baukasten ersetzt lokal die bisherige Om-Grafik in Spiel und Seitenbildern. Formreferenz ist das vom Nutzer verlinkte Tillig-Modell Cöln 82208; die [Osnabrücker Dampflokfreunde](https://osnabruecker-dampflokfreunde.de/fahrzeuge/gueterwagen/) beschreiben die hölzerne Bauart II d3 mit 1 m Bordwänden, Stahltüren sowie Ausführungen mit und ohne Handbremse. Das beweist nicht sämtliche Maße oder eine ursprünglich offene Bremserbühne. Auf ausdrücklichen Nutzerwunsch behalten beide Grafikvarianten die lange Bühne, Aufstiege, Geländer und Handbremse; eine Variante erhält ein Häuschen, die andere bleibt offen. Der kurze ungebremste Wagen ist hier nicht dargestellt. A1 und der eiserne Omk[u]/A6 werden nicht als identische Bauform behandelt. Die Arbeitsmaße und offenen Fragen, darunter die vom A1 abweichende Modellanschrift zur Ladefläche, stehen im [Omk-Quellenblatt](art/OMK_BAUKASTEN.md). Beide Omk-Varianten verwenden dieselbe 8,80-m-Grundform einschließlich Bühne, Rahmen, Kasten, Achsstand und Puffern. Die Hausvariante ergänzt nur das Bremserhaus mit Bremsradverkleidung; die offene Variante behält Bühne, Handbremse und Aufstiege. Der Spielkatalog verwendet dafür ausdrücklich dieselbe Länge und keine pauschale Hausverlängerung um 0,70 m. Diese Arbeitsmaße bleiben eine gestalterische Annahme bis zur Maßzeichnung.

## Signalbilder

Die Tagsignale orientieren sich an der [Eisenbahn-Signalordnung von 1907 als digitalisiertem Primärtext](https://de.wikisource.org/wiki/Bekanntmachung,_betreffend_die_Eisenbahn-Signalordnung): Signal 7 zeigt Halt, Signal 8a freie Fahrt im durchgehenden Gleis und 8b Fahrt in einen Abzweig mit zwei gehobenen Flügeln. Die Wegesignalisierung ist keine moderne pauschale Geschwindigkeitsanzeige. Die zeitgenössische Darstellung von [Hoogen in Rölls Enzyklopädie des Eisenbahnwesens, Ausgabe 1912–1923](https://eisenbahnwesens.de-academic.com/2390/Signalwesen) beschreibt außerdem Gleissperrsignale 14/14a. Die hier verwendete weiße Scheibe mit beweglichem schwarzem Balken ist eine vereinfachte Darstellung der späteren preußisch geprägten Form.

Die Hauptsignalgrafik verwendet einen vom Nutzer im Testgleis abgenommenen Baukasten mit schwarz-weißem Gittermast, rückseitigen Einzeltritten, Stellzügen und durchbrochenen Flügeln. Der untere Flügel steht bei Halt und einflügeliger Freistellung senkrecht nach oben; zur zweiflügeligen Freistellung folgt er zeitlich dem oberen. Diese konkrete Gestaltung und Bewegungsfolge sind bewusste Spielvorgaben, keine zugesicherte historische Normalbauform. Als visuelle Modellreferenz dient die vom Nutzer gelieferte [Darstellung preußischer Formsignale von MODwerkstatt](https://modwerkstatt.com/img/tpf2/models/full/preussische-formsignale/preussische-formsignale.webp). Maße, Quellen und Abnahme sind in [Hauptsignale](art/HAUPTSIGNALE_ENTWURF.md) beschrieben.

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

Schotter und Rundholz in offenen Wagen, Schnittholz bzw. Stückgut in gedeckten Wagen bilden vereinfachte Spielaufträge. Höchstmengen je Bauart (z. B. 15 t Schotter, 12 t Rundholz, 12 t Schnittholz, 10 t Stückgut) und die anteiligen Lade-/Entladezeiten sind Spielparameter. Sie beanspruchen keine Rekonstruktion historischer Ladeverfahren oder Frachttarife. Leer- und Ladungsmasse werden getrennt geführt; das Bremsmodell bleibt vereinfacht konstant.

Die Wahl eines automatischen Stellwerks ist eine moderne Bedienhilfe innerhalb der historischen Darstellung. Der manuelle Modus bleibt eine schematische Hebelbedienung mit reservierten Fahrwegen, kein vollständiger Nachbau eines Verschlussregisters. Der Halt fünf Meter vor dem Einfahrsignal ist eine gewählte Sicherheitsmarge des Prototyps.

## Warenwirtschaft (#5)

Betriebe, Rezepte, Lagergrößen, Arbeitszeiten und Mengen sind frei gewählte Spielparameter und keine belegten Produktionsdaten. Bewusste Vereinfachungen: Rundholz fährt in offenen Wagen (Om) oder auf Langholz- und Rungenwagen, Schnittholz und Stückgut in gedeckten Wagen (G); tatsächlich wurden Bretter oft offen verladen. Westhafen wird logisch über die Übergabe nach Lindenau bedient, als ob Lindenau die Wagen weiterleitet. Arbeitszeiten sind einfache Tagesintervalle ohne Sonn- und Feiertage. Der Durchgangsgüterzug und die Bahnpost bleiben außerhalb der Warenbilanz.

## Preise und Kassenbuch (#6)

Alle Beträge sind Spielwerte in Mark ohne Inflation. Sie orientieren sich grob an Vorkriegspreisen um 1913, weil die Inflationsjahre ab 1919 keine stabile Rechengröße bieten. Lokomotiven kosten 1.000 M je Tonne Dienstmasse (T 3 32.000 M, G 8.1 mit Tender 115.500 M), Güterwagen 550 M und Personenwagen 1.100 M je Tonne Eigengewicht; der Unterhalt beträgt je Betriebstag 0,05 % (Loks) bzw. 0,03 % (Wagen) des Kaufpreises. Frachttarife je Tonne, Zugleistungsentgelte, Kohle- und Wasserpreise sind frei gewählt und nicht aus Tarifbüchern belegt. Personal, Abschreibung, Steuern und Entfernungsstaffeln fehlen bewusst. Wartungsfristen (4 Fahrstunden, 80 km) sind stark verkürzte Spielwerte statt der historischen Untersuchungsfristen über Monate und Zehntausende Kilometer; neue Fahrzeuge kommen vereinfacht mit der gewöhnlichen Übergabe statt als Überführungsfahrt.

## Gleisabstände und Weichen im Bahnhof (#146)

Weichen der Gleisharfen: Neigung 1:9 mit 190 m Halbmesser. Diese Geometrie entspricht der preußischen Weiche Form 8a; ein [Fachaufsatz von 1936 im Organ für die Fortschritte des Eisenbahnwesens](https://www.ekeving.se/ext/Organ/1936/13.pdf) führt 1:9 mit 190 m für die Länderbahnen vor 1924 und nennt die preußische Form 8a ausdrücklich. Bisher waren die Harfenweichen mit rund 1:4,4 viel zu steil.

Gleismittenabstand: 4,5 m gelten für Bahnhofsgleise als übliches Mindestmaß der Zeit. Der Wert stammt aus einer Recherche in Sekundärquellen; eine Fundstelle in der Eisenbahn-Bau- und Betriebsordnung von 1904 wurde nicht im Originaltext geprüft. Er ist deshalb als Mindestmaß der Epoche übernommen, nicht als Zitat der Vorschrift. Zum Vergleich verlangt die heutige [EBO](https://www.gesetze-im-internet.de/ebo/BJNR215630967.html) in Bahnhöfen mindestens 4,0 m, bei Neubau 4,5 m.

Festlegung für das Spiel:

- Übergabegleise Gl2–Gl4 je 5,0 m: über dem Mindestmaß, mit Platz für Rangierer zwischen den Wagen (breiteste Fahrzeuge um 3,15 m) und so, dass das Grenzzeichen jeder Harfenweiche noch innerhalb der Harfe liegt.
- Gl1 zu Gl2 8,0 m: dazwischen liegt der Bahnsteig von Gl1, Kante 1,65 m von der Gleismitte, 4 m breit, dahinter gut 2,3 m Lichtraum zu Gl2. Bahnsteighöhe und -breite sind Spielannahmen, keine vermessene Anlage.
- Grenzzeichen dort, wo die Gleismitten 3,5 m auseinander liegen, wie beim späteren Regelwerk; bisher lag es spielintern bei 4,5 m. Weichenbereiche und Freimeldegrenzen folgen daraus.

## T11, Personenwagen und Grenzzeichen (0.7)

Die [Stacja Muzeum: OKi1-28 / preußische T11](https://stacjamuzeum.pl/tabor/lokomotywa-parowa-oki1-28-2/) nennt 1903–1910, 1’C, 80 km/h, 62,6 t und 11,190 m sowie 7,4 m³ Wasser und 2,5 t Kohle. Diese Eckdaten dienen der T11. Leistung 500 kW und Zugkraft 110 kN sind vereinfachte Spielparameter.

Die Abteilwagen verwenden die im Abschnitt „Baumuster und Maße der Abteilwagen“ zugeordneten Vorbildlängen und Achsstände. Massen, Ladungsmenge und einzelne Kastenteilungen bleiben dokumentierte Spielvereinfachungen. Die Standorte der rot-weißen Grenzzeichen werden aus der spielinternen Lichtraumtrennung abgeleitet. Karte, Testgleis und Handbuch verwenden denselben runden Baustein mit gewölbtem Kopf. Maße, Quellenvergleich und gestalterische Vereinfachungen stehen unter [Grenzzeichen](art/GRENZZEICHEN.md). Die mechanische Sicherungslogik bleibt vereinfacht; kein vollständig rekonstruiertes Regelwerk von 1920.

## EKW und DKW 49-190-1:9 (Studie, #155)

Vorlage sind die Planungsbögen von Weinert „Mein Gleis“ 2022 und 2026 (H0, DKW 49-190-1:9, 6,3°, 470 mm Länge, Artikel 74942). Umgerechnet 1:87 ergeben sich rund 40,9 m Gesamtlänge, spitze Herzstücke etwa 13,5 m und Zungenspitzen etwa 9 m von der Mitte sowie innenliegende Zungen mit Wurzeln vor den stumpfen Doppelherzstücken. Moderne Modellzeichnungen, kein Nachweis einer preußischen Bauart um 1920.

- Geometrie: zwei Geraden 1:9, Verbindungsbögen R = 190 m tangential an beide Gleismitten (Bogenanfang 10,52 m von der Mitte), theoretischer Kreuzungspunkt der spitzen Herzstücke 12,95 m.
- Feste Profile werden nicht gezeichnet, sondern abgeleitet: Schienenkopf überall, wo kein freigegebener Fahrweg seine Spurkranzrille (45 mm) braucht. Herzstückspitzen, Flügelschienen, Radlenker und Doppelherzstücke entstehen so aus derselben Geometrie.
- Zungen: Spitze dort, wo der Bogen 6 mm vom Stammgleis abweicht (rund 9 m von der Mitte); Wurzel so, dass eine offene Zunge (125 mm Aufschlag) nie in die Rille des Nachbarfahrwegs ragt. Daraus folgen rund 5,6 m Zungenlänge.
- Prüfung: Für jeden Fahrweg werden beide Spurkranzwege und Laufflächen durch die Anlage verfolgt (`tests/unit/slip-junctions.test.ts`).
- Bewusste Grenzen: An den stumpfen Doppelherzstücken bleibt für die geraden Fahrwege je eine ungeführte Strecke von rund 0,35 m, weil dort kein Radlenker ohne Sperrung des kreuzenden Fahrwegs möglich ist; das entspricht dem bekannten Grund, warum feste DKW kaum flacher als 1:9 gebaut werden. Schwellen sind vereinfachte durchgehende Langschwellen, die Darstellung ist eine flache Studie im Testgleis ohne Stellantrieb. Die EKW liegt seit dem Bw-Umbau am Westkopf im Betriebsnetz (Bogen von Übergabe I zur Strecke West, geradeaus ins Bw); die DKW bleibt Studie. Auf der Karte stammen Profile, Zungen, Langschwellen, Stellstangen, Antriebe und Laternen aus derselben Studie, gespiegelt auf die Kartenlage.

## Dreiwegweiche 190-1:9 (Studie, #155)

Die Dreiwegweiche (`junctionModel('dww')`, Testgleis `setup=junctions`) nutzt denselben Konstruktionskern wie EKW und DKW: Fahrwege als Gleismitten, Zungen aus der tatsächlichen Trennung von Fahrkante und Backenschiene, Herzstücke als Schnitte der Spurkranzrillen und Radlenker gegenüber jedem spitzen Herzstück. Gerader Strang und beide Abzweige haben R = 190 m bis 1:9. Das zweite Zungenpaar (rechts) beginnt erst hinter den Zungenwurzeln des ersten (links), derzeit 7,4 m versetzt; so liegt keine Zunge an einer anderen an. Es entstehen ein Mittelherzstück zwischen beiden Abzweigen (etwa 19,8 m hinter der ersten Zungenspitze) und zwei äußere Herzstücke (etwa 23,5 m hinter der jeweiligen Zungenspitze). Jede Weichenhälfte hat Antrieb, Stellstangen und Laterne wie eine einfache Weiche.

- Bewusste Grenzen: Versatz, Radien und Zungenlängen sind aus der Geometrie abgeleitet, nicht aus einem preußischen Musterblatt; versetzte Zungen entsprechen der in der Epoche verbreiteten Bauform, ein konkretes Vorbild ist nicht belegt. Die Schwellen sind durchgehende Langschwellen rechtwinklig zum geraden Strang, die Darstellung ist wie bei EKW und DKW eine flache Studie im Testgleis. Eine dreibegriffige Laterne ist nicht dargestellt.

## Lokschuppen und Wasserturm im Bw

Für preußische einständige Rechteckschuppen und kleine Bw-Wassertürme wurden keine frei zugänglichen Normalmaße gefunden; Recherchen lieferten fast nur Modellbahnbausätze und Einzelangaben (Wasserturm Altona 1905, Bauart Intze, 150 m³, Modell 1:10 mit etwa 1,2 × 3,8 m; Hinweise auf Backstein-, Fachwerk- oder reine Holzausführung preußischer Türme um 1880). Die Maße sind daher plausibel gewählt:

- Lokschuppen 32 × 8 m, Traufe 6,2 m, Tor 4 × 5 m lichte Weite mit zwei geöffneten Holzflügeln, Backstein mit Lisenen, eisernen Sprossenfenstern, Holzgiebeln, Pappdach mit Rauchlaterne und zwei Rauchschloten. Er deckt das Ende des Schuppengleises und die Abstellposition der Rangierlok; Wasserkran und Bekohlung bleiben im Vorfeld. Seit dem Umbau steht das Bw südlich des Westkopfs, erreichbar über die EKW aus Übergabe I. Das Nachfüllgleis biegt hinter W10 mit R = 140 m steiler ab, damit Bansen und Kran wie zuvor zwischen zwei 14 m auseinanderliegenden Gleisen Platz finden; der kleinere Halbmesser ist für ein reines Rangiergleis im Bw eine bewusste Vereinfachung. Ein eingeschossiger Anbau mit Pultdach steht an der Nordseite.
- Wasserturm achteckig, Backsteinschaft bis 11 m, verbretterter Behälteraufbau bis 16,1 m, Schieferzeltdach bis etwa 20 m. Der Behälter ist nicht nach einer bestimmten Bauart (Intze, Barkhausen) ausgeführt.
- Bewusste Vereinfachung: Das Dach des Lokschuppens samt Holzgiebeln wird ausgeblendet, solange die ausgewählte oder verfolgte Lok darin steht, damit sie sichtbar und anklickbar bleibt.

## Formvorsignal Vn

Vn verwendet für die Darstellung um 1920 eine zweibegriffige, klappbare gelbe Scheibe mit schwarz-weißem Rand, schräg angeordneten gelben/grünen Laternen und weißer Kennzeichnungstafel mit schwarzem Kreuz. Die waagerecht geklappte Scheibe kündigt Fahrt an, auch bei Hp 2 am Hauptsignal; ein späterer dreibegriffiger Zusatzflügel wird nicht dargestellt. Es folgt automatisch N und hat keinen Bedienhebel. Der Abstand von 250 m ist eine Vereinfachung des kompakten Spielplans.

Zeitgenössische Quelle: P. Wücke, Organ für die Fortschritte des Eisenbahnwesens, Heft 4, 15. Februar 1920, Beschreibung bestehender Vorsignale und davon zu unterscheidende Änderungsvorschläge: https://ekeving.se/ext/Organ/1920/04.pdf.

Die gestaffelte östliche Einfahrt nutzt das vorhandene zweiflügelige F vor W04 als innere Einfahrt, während N einflügelig Hp 0 / Hp 1 zeigt. Ai und Fo erteilen getrennte Fahrwegfreigaben. Historische Bahnhofsabstände, Blockabhängigkeiten und Vorsignalisierung von F sind damit noch nicht vollständig rekonstruiert.

SpI verwendet dieselbe stilisierte preußische Gleissperrsignal-Darstellung wie die übrigen Rangiersignale. Es steht vor dem spielinternen Freihaltebereich von W05 und schützt in Richtung Industrie die tatsächlich reservierte Fahrt. Die getrennte Bedienung durch Ai bildet keine vollständige historische Zustimmungs- oder Blockanlage nach.

### Grafikmaßstab und Laternen (0.15)

Die freigegebenen Rasterbilder bleiben unverändert. Stellwerksbilder sind auf 12 m Breite begrenzt, Industriehallen auf 22–42 m; diese Spielmaße sind plausible Näherungen und keine vermessenen Vorbildbauten. Horizontal gespiegelte Westansichten erhalten die Dachlage über dem Fahrwerk; asymmetrische Anbauteile werden dabei bewusst mitgespiegelt. Loklaternen folgen der tatsächlichen Betriebsart: zwei warme Lichtpunkte am fahrtrichtungsseitigen Lokende bei Zugfahrt, beim Rangieren je einer an beiden Lokenden auf der in Fahrtrichtung rechten Seite. Das ist die gewünschte vereinfachte Spielanzeige, kein vollständiger Nachbau historischer Signalvorschriften; auch bei geschobenen Zügen werden keine automatisch erfundenen Spitzenlaternen an Wagen ergänzt.

Radlage 0.15.1: Die nahe Radaufstandslinie wird anhand der Bildpixel auf die nahe Schiene der Regelspur (1,435 m) ausgerichtet. Wegen der gemalten Perspektive ist dies eine visuelle Kalibrierung, keine dreidimensionale Achsrekonstruktion. Der freigegebene O-Wagen bleibt unverändert.

Hauptsignale und die unmittelbar davor stehenden Gleissperrsignale (A/SpW, F/SpO, B/SpDw, P1/Sp1o, Q1/Sp1w) bilden im Spiel kombinierte Signalstellen mit getrennten Hebeln. Wie bei mechanischen Stellwerken üblich, erzwingt eine Hebelabhängigkeit die Reihenfolge: Das Hauptsignal lässt sich erst ziehen, wenn das Gleissperrsignal auf Fahrt (14a) steht, und hält es dann in dieser Lage fest. Ein Zug steht damit nie vor einem Sperrsignal auf Halt, während das Hauptsignal dahinter Fahrt zeigt. An den Gruppenausfahrsignalen P und Q bestimmt das Gleissperrsignal des abfahrenden Gleises, welches Gleis ausfahren darf; auch hier muss es vor dem Gruppensignal gezogen sein. Vereinfacht sind die betrieblichen fünf Meter Abstand der Signalobjekte (grafisch stehen die gekoppelten Sperr- und Hauptsignale nur einen Meter auseinander), die Ableitung der Abhängigkeit aus der Fahrstraße statt aus einem Verschlussregister und die Zusammenfassung von Zug- und Rangierfahrstraße desselben Fahrwegs in einem Schalter; mechanische Stellwerke um 1920 kannten Fahrstraßenhebel vor allem für Zugfahrten, Rangierfahrten wurden über einzeln gestellte Weichen und Sperrsignale gesichert.

Pufferkontakt: Fahrzeuglängen sind Längen über Puffer. Gekuppelte Fahrzeuge stehen in der Simulation Puffer an Puffer, wie beim Vorbild mit angezogener Schraubenkupplung; der frühere zusätzliche Kupplungsspielraum von 1 m entfällt. Die Spielgrafik zeigt jedes Fahrzeug unverzerrt in seiner Länge über Puffer, sodass sich die Puffer gekuppelter Fahrzeuge berühren. Federweg und Pufferspiel werden nicht abgebildet (#30).

Geschwindigkeiten im Spiel: Rangierfahrten 25 km/h, Fahrten über abzweigende Weichen (Hp 2, Signal 8b „Langsamfahrt“) 40 km/h, Bahnhofshauptgleis 60 km/h und Strecke bis zur Fahrzeughöchstgeschwindigkeit. Die Werte sind gerundete Spielannahmen in der Größenordnung damaliger Bahnhofs- und Weichengeschwindigkeiten, keine Auswertung einer bestimmten Fahrdienstvorschrift. Der Halteabstand von 10 m vor Haltsignalen ist eine Spielannahme, damit Züge sichtbar vor dem Signal stehen.

Vv verwendet dieselbe zweibegriffige Formvorsignal-Darstellung wie Vn und folgt V automatisch. Sein Abstand von 200 m ist dem kompakten Westzulauf geschuldet. SpS/SpM stehen außerhalb der geometrischen Weichenfreihaltebereiche; der Abstand von fünf Metern zwischen F und SpO entspricht der stilisierten Signalstelle A/SpW.

Baumbestand (0.15.3): Die freigegebenen generierten Kronen von Stieleiche, Linde und Gemeiner Fichte werden als orthografische Draufsicht mit Licht von links oben verwendet. Spiel-Kronendurchmesser 9/7/5 m mit ±20 % Größenvariation; keine botanisch vermessenen Einzelbäume. Die Mischung ist dekorativ und bildet keine historische Pflanzkartierung ab. Neue Wagen besitzen unterschiedliche, deterministisch gewählte Endausrichtungen; dadurch stehen Bremserhäuser im Zugverband nicht alle an derselben Seite. Vorhandene Ausrichtungen bleiben gespeichert.

Schräge Baumansichten 0.15.4: Auf Wunsch ersetzen die ursprünglichen schrägen Eichen-, Linden- und Fichtenbilder die reinen Kronen-Draufsichten. Der jeweilige Stammfuß ist der Kartenanker; die Baumstandorte werden nach ihrer Tiefe gezeichnet. Die Perspektive ist eine bewusste gestalterische Näherung an die übrigen leicht schrägen Spielgrafiken. Dichte und Artenmischung dienen der Landschaftsgestaltung, ohne historische Pflanzbestände zu behaupten.

Zusammenhängende Wälder 0.15.5: Die freigegebenen Waldgruppen W01–W04 ergänzen die schrägen Einzelbäume. Ihre Spielbreiten betragen ca. 42–50 m, die Tiefen ca. 9–25 m, jeweils mit kleiner Größenvariation. Überlappungen und Waldränder verbergen die wiederholten Bildgrenzen; es sind keine mathematisch nahtlosen Kacheln. Die Landschaft bleibt eine bewusste grafische Vereinfachung ohne historisch kartierten Baumbestand. Die Original-PNGs werden unverändert verwendet.

## Blöcke, Gleisfreimeldung und Fahrstraßenauflösung (#16, #1, #21)

Mechanische Stellwerke preußischer Bauart besaßen um 1920 in der Regel keine elektrische Gleisfreimeldung und kein ausgeleuchtetes Gleisbild; der Wärter prüfte das Freisein der Gleise durch Hinsehen und Zugschlussbeobachtung. Die Blöcke (begrenzt durch Hauptsignale und Grenzzeichen), die Freimeldelampen in der Kopfzeile der Hebelbank und die blockbasierte Freiprüfung für Zugfahrstraßen sind deshalb bewusste Spielvereinfachungen, die diese Beobachtung ersetzen. Ebenso ist die Ausdehnung eines Weichenbereichs bis an ein höchstens 5 m hinter dem Grenzzeichen stehendes Hauptsignal eine Vereinfachung der Isolierstoß-Anordnung. Dass eine befahrene Fahrstraße im manuellen Stellwerk bis zur Auflösung durch den Spieler festgelegt bleibt, lehnt sich an die von Hand aufzulösende Fahrstraßenfestlegung an; Blockfelder und ihre elektrische Abhängigkeit werden nicht nachgebildet.

## Halttafeln, Rangierhalttafeln und Prellböcke (#22)

Die Kartenzeichen nutzen H-Tafel, eine gerundete Rangierhalttafel mit Aufschrift und eine rote, weiß geränderte Haltscheibe am Prellbock. Die rote rechteckige Form ist bereits als Signal 6 b in der Signalordnung 1907 belegt; „Sh 2“ ist hier eine spätere Vergleichsbezeichnung. Eine einheitliche preußische H-/Rangierhalttafelform um 1920 ist damit nicht belegt. Haltepunkte und Rangiergrenzen wurden auch örtlich angeordnet oder durch Merkzeichen und Dienstanweisungen geregelt. Die Spielzeichen bleiben eine bewusste Vereinfachung. Die Länderbahn-Prellböcke orientieren sich gestalterisch am Weinert 3355 mit geschwungenen Schienenstützen und Holzbohle. Konkrete preußische Normalmaße und Datierung dieser Ausführung sind nicht gesichert; die Maße sind eigene metrische Annäherungen. Quellen, Anker und Grenzen stehen unter [Länderbahn-Prellbock](art/BUFFER_STOPS.md).

Die gerundete Rangierhalttafel mit Aufschrift ist erst später belegt. Das frühere schwarze Halbkreissymbol wurde durch diese Form ersetzt. Moderne Herstellermaße, Vorder-/Rückseiten, angenommenes Befestigungsmaterial und die Datierungsgrenzen stehen mit Quellen in [Statische Tafeln](art/STATIC_BOARDS.md). Spiel, Lab und Handbuch verwenden dieselbe Tafelgestaltung; die Spielregeln bleiben unverändert.

## Streckenblock, Erlaubnis und Rückblock (#2)

Der eingleisige Streckenblock mit Erlaubnisfeld und Rückblock ist dem Felderblock preußischer Strecken nachempfunden: Nur der Bahnhof mit der Erlaubnis darf Züge auf die Strecke lassen, und die Strecke bleibt bis zur Rückblockung durch den Nachbarbahnhof gesperrt. Vereinfacht sind die feste Fahrzeit von 3 Betriebsminuten bis zum Nachbarbahnhof, die stets erteilte Erlaubnis des simulierten Nachbarn und das Fehlen von Blockfeldern, Blockinduktor und Zugmeldeverfahren.

## Blockstelle und selbsttätige Blocksignale (#13)

Preußische Strecken um 1920 wurden mit Felderblock und besetzten Blockstellen in Raumabschnitte geteilt; selbsttätige Blocksignale mit Gleisstromkreisen setzten sich in Deutschland erst später durch. Der Selbstblock der Blockstelle Bk ist daher eine bewusste spielerische Vereinfachung. Die Bedienung von Hand entspricht eher der historischen Blockstelle, jedoch ohne Blockfelder und Zugmeldungen. Die Blocksignale sind einflügelige Formsignale mit Formvorsignal im gleichen verkürzten Abstand wie Vn (250 m statt des Regelbremswegs).

## Flankenschutz und Zustimmung (#3)

Mechanische Stellwerke sicherten Flanken über Schutzweichen und Gleissperrsignale in den Fahrstraßenverschlüssen; Fahrten über Stellwerksgrenzen erforderten die Zustimmung des Nachbarstellwerks (Zustimmungsabhängigkeit, häufig über Blockfelder). Im Spiel werden Schutzelemente automatisch im Nahbereich ermittelt, und die Zustimmung gilt als erteilt, solange das Element nicht widersprüchlich beansprucht ist; Zustimmungsfelder und Blockinduktoren werden nicht nachgebildet.

## Zuggattungen, Zugnummern und Betriebsverfahren (#26)

Grundlage für Zugleistungen (#27), Disposition (#4) sowie Durchfahrten und Sonderverkehre (#28). Hauptquelle ist Röll, _Enzyklopädie des Eisenbahnwesens_, 2. Aufl., die die preußischen bzw. Reichsbahn-Vorschriften (BO § 70, FV §§ 5, 33, 35) wiedergibt: [Bd. 8, 1917](https://archive.org/details/enzyklopdiedes08rl) und [Bd. 10, 1923](https://archive.org/details/enzyklopdiedes10rl). Kennzeichnung: **belegt** (Quelle gelesen), **wahrscheinlich** (nur Suchauszug oder Sekundärquelle), **Annahme** (Spielfestlegung ohne Beleg).

### Zuggattungen

Die Fahrdienstvorschriften unterscheiden regelmäßige Züge und Sonderzüge; die Rangordnung teilt ein in Schnellzüge, Eilzüge, Personenzüge, Militärsonderzüge, Eilgüterzüge, Ferngüterzüge, Durchgangsgüterzüge, Nahgüterzüge und Hilfszüge. Daneben stehen Bezeichnungen nach dem Verkehrszweck wie D-Zug, Postzug, Übergabezug, Bedarfszug, Leerfahrt und Arbeitszug (Röll Bd. 10, „Zuggattung“, S. 506 f.; **belegt**). Eilzüge sind in Preußen seit 1907 eigene Gattung, FD-Züge erst ab 1923 ([Eilzug](https://de.wikipedia.org/wiki/Eilzug), [Fernschnellzug](https://de.wikipedia.org/wiki/Fernschnellzug); **wahrscheinlich**). Die Kürzel D, E und P sind zeitgemäß; Eg, Dg, Ng, Üb und Lz sind für die Reichsbahn der späteren 1920er Jahre belegt, für 1920 aber nicht nachgewiesen (**Annahme**, bewusst verwendet). Amtlich hieß der Militärzug „Militärsonderzug“. Hofzüge entfallen nach 1918.

### Rangordnung und Verspätungen

Nach BO § 70 haben in der Regel Schnell- und Eilzüge Vorrang vor Personen- und Güterzügen, Personenzüge und Militärsonderzüge vor Güterzügen, Eilgüterzüge vor Frachtgüterzügen, Fern- und Durchgangsgüterzüge vor Nahgüterzügen; dringliche Hilfszüge gehen allen vor. Bei Verspätungen dürfen Zugleitung und Fahrdienstleiter von der Rangordnung abweichen, um die bestmögliche Abwicklung zu erreichen (Röll Bd. 8, „Rangordnung der Züge“, S. 172 f.; **belegt**). Planmäßige Überholungen werden verlegt, wenn sich dadurch Verspätungen verringern oder nicht auf andere Züge übertragen; der Fahrdienstleiter entscheidet anhand einer Vorsprungstafel mit Mindestvorsprung des nachrangigen Zuges (Beispiel: Güterzug 14–17 min, Personenzug 8 min vor einem Schnellzug) (Röll Bd. 10, „Überholung“, nach FV § 35; **wahrscheinlich**, Wortlaut nur vom Recherche-Agenten gelesen). Verspätungen über 10 min werden den folgenden Stationen gemeldet, etwa „Z. 301 später 15 Min.“ (Röll Bd. 10, „Zugverspätung“, nach FV § 33; **wahrscheinlich**).

Im Spiel (**Annahme**, angelehnt an FV § 33 und BO § 70): Ein Zug mit mehr als 10 min erwarteter Verspätung wird hinter pünktliche Züge eingereiht, damit sich seine Verspätung nicht überträgt; die 10 min entsprechen der Meldegrenze für Verspätungen. Das Vorlassen durch den Spieler im manuellen Stellwerk bildet den Spielraum des Fahrdienstleiters nach. Eine Vorsprungstafel wird nicht nachgebildet.

### Zugnummern

Jeder Zug erhält eine Nummer (FV § 5 (4)). Für die deutschen Reichsbahnen gilt: ungerade Nummern soweit möglich von West nach Ost und von Süd nach Nord; ein Richtungswechsel allein ändert die Nummer nicht; sie gilt von der Zugbildungs- bis zur Auflösungsstation, auch wenn Wagengruppen ab- oder zugehen; auf einem Bahnhof und einer Strecke kommt jede Nummer nur einmal vor; der erste Zug nach Mitternacht erhält die niedrigste Nummer seiner Reihe, von Zug und Gegenzug der erste die niedrigere (Röll Bd. 10, „Zugnummer“, S. 514; **belegt**). Die heutige Regel ist umgekehrt und gilt hier nicht. In Falkenried fahren Züge nach Lindenau (Ost) daher mit ungerader, nach Westhafen (West) mit gerader Nummer.

### Festlegung für das Spiel

| Rang | Gattung                         | Kürzel             | Nummernbereich | Bemerkung                                         |
| ---- | ------------------------------- | ------------------ | -------------- | ------------------------------------------------- |
| 0    | Dringlicher Hilfszug            | Hilfszug           | ohne Plan      | vor allen Zügen (**belegt**)                      |
| 1    | Schnellzug                      | D                  | 1–5000         | **belegt**                                        |
| 1    | Eilzug                          | E                  | 1–5000         | **belegt**                                        |
| 2    | Personenzug                     | P                  | 1–5000         | **belegt**                                        |
| 2    | Militärsonderzug                | Msdz (**Annahme**) | 30001–39999    | Reihe im Spiel **Annahme**, Ankündigung 15 min    |
| 3    | Eilgüterzug, Post- und Milchzug | Eg                 | 6000–6300      | **belegt**                                        |
| 4    | Fern- und Durchgangsgüterzug    | Dg                 | 6501–8000      | Bereich im Scan schwer lesbar, **wahrscheinlich** |
| 5    | Nahgüterzug                     | Ng                 | 8001–20000     | **belegt**                                        |
| 5    | Bedienungs- und Übergabezug     | Üb                 | 40001–50000    | **belegt**; Übergabe Lindenau als Üb 44002/44003  |
| 6    | Leerfahrt, Lokzug               | Lz                 | 20001–30000    | **belegt**                                        |

Bei gleichem Rang entscheidet die Planzeit, danach die Zugnummer, damit die Disposition deterministisch bleibt (**Annahme**). Abweichungen bei Verspätung trifft im manuellen Betrieb der Spieler, im automatischen Betrieb eine feste Regel.

### Post und Militär

Die Post konnte keine eigenen Züge verlangen, hatte aber Anspruch darauf, dass jeder Regelzug einen von ihr gestellten Bahnpostwagen unentgeltlich mitnimmt; die Bahn rangierte und unterhielt die posteigenen Wagen ([Eisenbahnpostgesetz 1875, Art. 1, 2, 6](https://de.wikisource.org/wiki/Gesetz,_betreffend_die_Ab%C3%A4nderung_des_Gesetzes_%C3%BCber_das_Postwesen); **belegt**). Post reist daher im Spiel als Bahnpostwagen in P-, E- und D-Zügen; der Austausch erfolgt im planmäßigen Halt, 1–3 min (**Annahme**). Kleine Militärtransporte liefen mit Regelzügen, größere als Militärsonderzug mit eigenem, den Stationen rechtzeitig bekanntgegebenem Fahrplan; Vorrang vor allen Zügen galt nur im Kriegsbetrieb (Röll, „Militärbeförderung“, „Sonderzug“, „Kriegsbetrieb“; **wahrscheinlich**). Nach 1919 gibt es im Spiel keine regelmäßigen Militärzüge. Umgesetzt (#28): Der Personenzug führt einen Bahnpostwagen, der Austausch verlängert den Halt auf 2 min; der Schnellzug hält in Falkenried nicht, sein Bahnpostwagen fährt durch (**Annahme**).

### Zugmeldeverfahren

Das Verfahren besteht aus Anbieten und Annehmen, Abmelden („Z 7 ab 6¹⁵“) und Rückmelden („Z 7 hier“); bei arbeitendem Streckenblock ersetzt die Blockbedienung die Rückmeldung. Jede Station führt ein Zugmeldebuch, die Wortlaute sind vorgeschrieben, übermittelt wird per Telegraph oder Fernsprecher (Röll, „Zugfolge“; **wahrscheinlich**). Der Spielablauf je Zug: anbieten und annehmen, ins Zugmeldebuch eintragen, Fahrstraße und Signal stellen, abmelden, Rückmeldung bzw. Rückblock abwarten. Die genauen Spalten des Zugmeldebuchs von 1920 sind nicht belegt. Umgesetzt (#28): Anbieten und Annehmen für ausfahrende Züge mit Gleisplatz beim Nachbarn (Westhafen 3, Lindenau 2 Gleise, Verweildauer 8 bzw. 10 min; **Annahme**), Rückmeldung mit dem Rückblock. Abmelden und Annehmen einfahrender Züge sind nicht als eigene Bedienhandlung nachgebildet (**Vereinfachung**).

### Durchfahrt und Überholung im Spiel (#28)

Nach der Rangordnung (BO § 70) überholt der Schnellzug den Durchgangsgüterzug; der Güterzug wartet dazu in einem Nebengleis. Falkenried hat kein eigenes Überholgleis, deshalb dienen die Übergabegleise der Harfe als Überholgleise (**Annahme**). Der Güterzug weicht aus, wenn der Schnellzug schon unterwegs ist oder binnen 10 Betriebsminuten fällig wird (**Annahme**, Spielwert). Zusammensetzung des D-Zugs (Pw3, C4ü, BC4ü, AB4ü, B4ü und PwPost) und des Dg (G, Ommk, Omk, V, Kr, Pwg mit Stückgut, Kohle, Schotter, Vieh und Kalk) ist konstruiert (**Annahme**). Militärsonderzüge kommen außerplanmäßig im reproduzierbar gewürfelten Abstand und werden 15 Betriebsminuten vorher angekündigt; Zusammensetzung (CC, G-Wagen für Truppen und Pferde, Rungenwagen mit Feldfahrzeugen, Pwg) und Lok G 8.1 sind konstruiert (**Annahme**). Wagen fahren im Spiel höchstens 65 km/h, deshalb erreicht der Schnellzug nicht die 100 km/h der P 8 (**Vereinfachung**).

### Schlepptenderloks und Wenden

Mit dem Tender voran fahrende Züge und Lokomotiven waren nach BO § 66 auf 45 km/h begrenzt (Organ für die Fortschritte des Eisenbahnwesens 1939, Heft 5, nach BO 1928; **wahrscheinlich**, Geltung für 1920 **Annahme**). Das Spiel verwendet 45 km/h für Schlepptenderloks rückwärts; Tenderloks fahren in beiden Richtungen gleich schnell (**Annahme**). Seit #28 umgesetzt; Falkenried hat keine Drehscheibe, gewendet wird bei den Nachbarn. Übliche Drehscheiben hatten um 1920 etwa 16 m Durchmesser, die P 8 passte nur mit abgekuppeltem Tender (Organ 1929, Heft 23; [Preußische P 8](https://de.wikipedia.org/wiki/Preu%C3%9Fische_P_8); **wahrscheinlich**). Kleine Bahnhöfe besaßen meist keine Drehscheibe; dort fuhren überwiegend Tenderloks (**Annahme**).

| Lok   | Achsfolge | Vmax     | Bauart        | Länge ü. P. | Leistung | Einsatz                           |
| ----- | --------- | -------- | ------------- | ----------- | -------- | --------------------------------- |
| G 7.1 | D n2      | 45 km/h  | Schlepptender | 16,61 m     | 485 kW   | Nahgüterzug, Rangierdienst        |
| G 8.1 | D h2      | 55 km/h  | Schlepptender | 18,29 m     | 927 kW   | schwerer Güterzug                 |
| G 10  | E h2      | 60 km/h  | Schlepptender | 18,91 m     | 809 kW   | Güterzug                          |
| P 8   | 2'C h2    | 100 km/h | Schlepptender | 18,59 m     | 868 kW   | Personen- und Eilzug              |
| T 9.3 | 1'C n2t   | 65 km/h  | Tenderlok     | 10,70 m     | 323 kW   | Nebenbahn, Personen- und Güterzug |
| T 11  | 1'C n2t   | 80 km/h  | Tenderlok     | 11,19 m     | 382 kW   | Personenzug                       |
| S 10  | 2'C h4    | 110 km/h | Schlepptender | 20,75 m     | 861 kW   | Schnellzug                        |

Freigaben im Spiel (**Annahme**): G 8.1 für Dg, Ng, Üb und Lz; T 11 für P, Ng, Üb und Lz; T 3 nur für Lz und Rangierdienst. Die Spielwerte von G 8.1 und T 11 folgen seit #15 der Tabelle.

Im Spiel umgesetzt (#15): T 9.3, G 7.1, G 10 und P 8 kommen mit Länge, Masse (bei Schlepptenderloks einschließlich Tender), indizierter Leistung und Höchstgeschwindigkeit aus der Tabelle hinzu; G 8.1 und T 11 wurden an dieselben Werte angeglichen. **Annahmen:** Anfahrzugkräfte von T 3, T 9.3, T 11 und G 7.1 (Spielwerte 70, 95, 110 und 140 kN; G 8.1, G 10 und P 8 seit dem Lokkatalog mit belegten 194, 177 und 113 kN), Tendermasse der G 7.1 (rund 38 t) sowie Kohle- und Wasservorräte von G 7.1, P 8 und T 9.3. Die 45-km/h-Grenze für Fahrten mit Tender voran wird nicht nachgebildet, weil Zugfahrten in der Betriebsstelle ohnehin auf 8 m/s (rund 29 km/h) begrenzt sind; sie wird mit Streckengeschwindigkeiten relevant. Betriebsnummern der neuen Loks sind fiktiv.

Lokdaten nach den Infoboxen der jeweiligen Wikipedia-Artikel (Sekundärquelle, indizierte Leistung). Die Einsatzzuordnung der G 7.1 um 1920 ist eine **Annahme**.

### Offene Punkte

Wortlaut der FV 1907 bzw. einer Ausgabe um 1921, BO 1904 § 66, Spalten des Zugmeldebuchs, Primärbeleg der Gattungskürzel für 1920 und Gesamtachsstände von G 10 und P 8 mit Tender.

## Wagenbauarten 1880–1920 (#15)

Je Gattung eine typische Bauart; die Daten stehen im Fahrzeugkatalog des Spiels (`wagon-classes-goods.ts`, `wagon-classes-passenger.ts`). Kennzeichnung wie oben; im Katalog sind Annahmen sichtbar markiert.

### Güterwagen

Quellen: Röll Bd. VI, „Güterwagen“ S. 17–36, „Kalkwagen“ S. 318–320, „Kesselwagen“ S. 349–354 ([archive.org](https://archive.org/details/enzyklopdiedes06rl)); Röll Bd. IX, „Selbstentladewagen“ S. 25–28; [Güterwagen der Verbandsbauart](https://de.wikipedia.org/wiki/G%C3%BCterwagen_der_Verbandsbauart); [Gattungszeichen deutscher Eisenbahnwagen](https://de.wikipedia.org/wiki/Gattungszeichen_deutscher_Eisenbahnwagen); [Normalie (Eisenbahn)](<https://de.wikipedia.org/wiki/Normalie_(Eisenbahn)>); [Begleitwagen](https://de.wikipedia.org/wiki/Begleitwagen); [Liste bayerischer Güterwagen](https://de.wikipedia.org/wiki/Liste_bayerischer_G%C3%BCterwagen).

- **Bezeichnungen:** Für die Zeit bis 1920 gelten die preußischen Gattungszeichen (eingeführt um 1890) und die Verbands-Musterblätter A1–A11 (ab 1910). „G 10“, „Om 12“, „R 10“ oder „SS 15“ sind Bauartnummern der Deutschen Bundesbahn ab 1951; Gattungsbezirke mit Städtenamen gibt es erst ab 1921/22 (**belegt**). Das Zeichen R gilt erst ab 1914, H für Langholz erst ab 1924, davor HH für das Wagenpaar (**belegt**).
- **Ladegewichte:** üblich 15 t; ältere Wagen 10 oder 12,5 t, offene Massengutwagen ab etwa 1905 bis 20 t. Ein Wagen durfte nach den Technischen Vereinbarungen höchstens 3,6 t je Meter Länge über Puffer wiegen (Röll Bd. VI S. 21–22, **belegt**); der Katalogtest prüft diese Grenze.
- **Zuordnung der Güter** (Röll Bd. VI S. 19, **belegt**): gedeckt für nässe- und diebstahlgefährdetes Gut, offen für Kohle, Koks, Erz und Ziegel, Rungen- und Schienenwagen für Bretter, Schienen und Fahrzeuge, Klappdeckelwagen für losen Kalk, Kesselwagen für Öl, Teer, Spiritus und Wein, Kühlwagen für Bier, Fleisch, Fisch und Milch.
- **Privatwagen:** Kessel-, Bier- und Kühlwagen waren überwiegend Privatwagen; eine einheitliche Kühlwagenbauart gab es nicht (**belegt**).
- **Bremserhaus:** Etwa ein Drittel der Güterwagen hatte eine Spindelbremse; fast alle Bauarten gab es mit und ohne Bremserhaus, der Wagen mit Bremserhaus ist etwa 0,7 m länger und 0,5–1,3 t schwerer (**belegt**). Im Katalog ist das Bremserhaus eine Variante derselben Bauart; belegt sind beide Fassungen bei Ommk (Länge), HH und Kr. Sonst rechnet das Spiel mit +0,7 m und +0,8 t (**Annahme**). Im Fahrzeugbestand fahren der dritte Om und alle G-Wagen mit Bremserhaus; die Verteilung ist eine Spielannahme. Lademengen und Ladezeiten von Ommk, Ot, Rungenwagen und HH im Spiel sind Annahmen; Karten- und Seitenzeichnungen ohne Bildvorlage sind vereinfachte Bauformen, keine maßstäblichen Rekonstruktionen. Schienenwagen A11 hatten nie, SSml A3 immer ein Bremserhaus (**belegt**).
- **Annahmen:** Eigengewichte von Ommk (A10), Sml (A11), V (A8), Kühl-, Selbstentlade- und Arbeitswagen sowie die Maße von Selbstentlade-, Kessel- und Arbeitswagen; das Merkbuch der preußisch-hessischen Staatsbahnen von 1915 war online nicht verfügbar.
- **Bestandswagen im Spiel:** Der gedeckte Wagen entspricht A2 ohne Bremse (9,6 m, 9,3 t, 15 t). Der offene Wagen ist A1 nachempfunden, im Spiel aber 8,5 m und 7,8 t statt 8,8 m und 8,5 t; die Abweichung bleibt bis zu den Fahrzeugvarianten bestehen, damit Fahrzeugpositionen erhalten bleiben. Der gedeckte Wagen holt im Spiel weiterhin Holz am Sägewerk, obwohl Schnittholz vorbildgerecht eher auf Rungenwagen reiste (**Vereinfachung**).

### Personenzugwagen

Quellen: Röll Bd. VIII, „Personenwagen“ S. 17–33 und 61 f., „Postbeförderung“ S. 99 f., „Postwagen“ S. 106–108; Röll Bd. V, „Gepäckwagen“ S. 302–305; [Abteilwagen](https://de.wikipedia.org/wiki/Abteilwagen); [Gepäckwagen](<https://de.wikipedia.org/wiki/Gep%C3%A4ckwagen_(Eisenbahnwagen)>); [Bahnpostwagen](https://de.wikipedia.org/wiki/Bahnpostwagen); [Wagenklasse](https://de.wikipedia.org/wiki/Wagenklasse); Vortrag „Preußische Personenwagen“ des MIST4 (2011, nach EFA 6.1, Konrad und Cohausz), [PDF](https://www.mist-4.de/archiv/2011-07-vortrag-preuss-personenwagen.pdf).

- Ab 1883/84 baute Preußen dreiachsige Abteilwagen nach Normalien; zwei- und dreiachsige Wagen liefen um 1912 nur noch in Personenzügen und auf Nebenbahnen, Schnellzüge führten Drehgestellwagen (Röll Bd. VIII S. 21 f., **belegt**). D-Züge ab 1892, Eilzüge ab 1907 (**belegt**).
- Klassenfarben: I gelb, später grün mit gelber Umrandung; II grün; III braun; IV grau; Packwagen braun (**wahrscheinlich**). Die IV. Klasse bestand in Preußen von 1852 bis 1928 (**belegt**).
- Bahnpostwagen gehörten der Reichspost; die Bahn beförderte und rangierte sie unentgeltlich (**belegt**). Für Nebenbahnen gab es bahneigene Gepäck-/Postwagen (Röll Bd. V S. 305, **belegt**).
- Abteilwagenlängen und Laufwerksmaße folgen den zugeordneten Baumustern im Abschnitt „Baumuster und Maße der Abteilwagen“. Die gemeinsamen Formbaukästen vereinfachen historische Fenster-, Tür- und Abortteilungen; die Leermassen bleiben gekennzeichnete Annahmen. Einzelheiten des Baukastens stehen in [ABTEILWAGEN_BAUKASTEN.md](art/ABTEILWAGEN_BAUKASTEN.md).

## Lokomotivgattungen 1880–1920 (#15)

Der Fahrzeugkatalog führt 69 preußische Gattungen: S 1–S 10.2, P 1–P 10, G 1–G 12 einschließlich G 12.1 sowie T 0–T 20. Quelle sind die Infoboxen der Artikel „Preußische …“ der deutschen Wikipedia und die [Liste der preußischen Lokomotiven und Triebwagen](https://de.wikipedia.org/wiki/Liste_der_preu%C3%9Fischen_Lokomotiven_und_Triebwagen); jede Gattung nennt ihre Quelle in `src/simulation/locomotive-rows-*.ts`.

- **Bewusst außerhalb des Zeitraums:** P 10 (ab 1922) und T 20 (ab 1923) sind im Katalog als „nach 1920“ gekennzeichnet. Die G 12 wurde ab 1917 gebaut und liegt im Zeitraum.
- **Weggelassen:** P 0 (Einzellok 1874), S 8 (Umbau zweier S 9), S 11 (österreichische Übernahme 1918–1922), G 9 Bauart Mallet (Namensdopplung), T 4.3, T 13 Bauart Hagans, die Versuchsloks T 14 und T 16 Bauart Altona sowie die erst ab 1921 gebaute T 13.1.
- **Mehrere Bauarten in einer Gattung:** Die Werte gelten für die Hauptbauart, Baujahr und Stückzahl für die ganze Gattung (S 1, S 5.1, S 7, S 10.1, P 4.1, T 3).
- **Annahmen:** Masse mit Tender ist nur bei G 8.1, G 10, G 12, P 8 und P 10 belegt; sonst Lokmasse plus Tendermasse je Tenderbauart (3 T 16,5, 2'2' T 21,5 und 2'2' T 31,5 aus Artikeln zurückgerechnet, übrige Tender geschätzt). Bei rund 30 älteren Gattungen ist die Leistung geschätzt, bei mehreren Tenderloks die Vorräte. Anfahrzugkräfte sind nur bei 14 Gattungen belegt; sonst zeigt der Katalog „unbekannt“. Alle Schätzungen sind im Katalog als Annahme gekennzeichnet.
- **Widersprüche:** Stückzahlen weichen zwischen Liste und Einzelartikel oft ab (z. B. P 8 3438 statt 3498, G 12 1168 für Preußen statt rund 1500 insgesamt); verwendet ist die Zahl für Preußen. Die Längenangabe von G 8.2 und G 8.3 (rund 17 m) ist offensichtlich fehlerhaft; angesetzt sind 19,9 m als Annahme. Die T 3 hat laut Quelle 1,9 t Kohle und 5 m³ Wasser; das Spiel verwendet diese Werte jetzt auch im Lokdienst.

## Wasserkran: Baukasten-Prototyp

Der einfache Ausleger orientiert sich am [Modellvergleich Weinert 3397](https://www.modellbahn-kramm.com/sc/20/p/943/3397?lang=de&pg=43) und der [Herstellerliste](https://weinert-modellbau.de/images/stories/pdf/weinert-preise2018.pdf#page=4). Die [Bestandsaufnahme des erhaltenen Krans in Leipzig-Plagwitz, R. Heilmann, 26.12.2016](https://stiftung-ecken-wecken.de/sites/default/files/2023-03/161226_A-Roland%20Heilmann_Wasserkran-Bestandsaufnahme.pdf) belegt die Trennung von Grundplatte/Standrohr/Ventilbetätigung und Ausleger/Kopfstück/Drehhebel sowie das obere Drehgelenk. Sie belegt keine konkrete KPEV-Normalie dieses Prototyps. Spätere elektrische Anbauten werden nicht übernommen. Die [preußischen Vorschriften für Bahnwasserwerke vom 12. November 1911](https://sbc.org.pl/Content/658042/PDF/ii25032-1911-00-0001.pdf#page=102) sind eine zeitgenössische Quelle für Aufstellung und Betrieb, kein Maßnachweis für das gezeichnete Modell. Recherche: 03.12.2026; nur Quellenlinks, keine Referenzbilder übernommen.

**Annahmen:** Ausladung 3,20 m, Drehpunkt 3,65 m über Boden, Fußplatte 1,30 × 1,00 m, Rohrdurchmesser, Flansche, Abspannung, Schlauch und grüngrauer Anstrich sind vorläufige Konstruktionsmaße und Gestaltung. Die exakte preußische Bauform und Datierung sind vor einer historischen Endabnahme noch zu sichern. Der Füllanker der T3 (0,45 m längs der Fahrzeugmitte, 0,60 m zur krannahen Seite, 2,35 m über Boden) ist eine grafische Annahme, kein belegter Einfüllstutzen; andere Lok-/Tenderbauarten bekommen ohne belegten eigenen Anker keinen Wasserstrahl.

**Bewusste Vereinfachungen:** Die Grafik ist eine deterministische Konstruktion aus lokalen Bauteilen mit Pivots und Ankern, zunächst ohne Bildtexturen, Personal, Schlagschatten oder Wasserpartikel. Metrischer Grundriss und parallele Höhenprojektion `y − 0,55 × z` passen zur bestehenden Karte; keine Perspektivverzerrung oder Kameradrehung. Fundament/Säule und Ausleger/Schlauch liegen getrennt unter bzw. über den Fahrzeuggrafiken; dies ersetzt noch keine allgemeine räumliche Verdeckung aller Spielobjekte. Schlagschatten können später aus derselben Geometrie im Renderer entstehen.

Der Kran steht im Vorfeld des Bw-Schuppens; der Bahnsteigkran wurde entfernt. Die Bildphasen nutzen ausschließlich den bestätigten Wasserdienst: drei Sekunden Ausschwenken, Füllen bis fünf Sekunden vor Dienstende, fünf Sekunden Rückschwenken. Die Versorgungsdauer beträgt 45 Sekunden. Restzeit statt eigener Animationsuhr sorgt für dieselbe Darstellung nach Laden und bei Pause. Nicht geometrisch erreichbare Füllpunkte bleiben in sicherer Ruheansicht; neue Wasserdienste am Kran setzen geometrische Ausrichtung voraus. Im Schuppen bleiben Kohle und Reparatur; neue Wasserdienste benötigen den passenden Bw-Krananschluss. Der Wasservorrat steigt nur während der Füllphase bis zur bauartspezifischen Kapazität. Die Grafik erzeugt keine zusätzliche Betriebsfreigabe.

**Kranlaterne:** Die [Signalordnung vom 5. Juli 1892, Abschnitt V, Signale 15/16](https://de.wikisource.org/wiki/Bekanntmachung,_betreffend_die_Signalordnung_f%C3%BCr_die_Eisenbahnen_Deutschlands#V._Signale_an_Wasserkrahnen.) belegt weißes Licht bei gleisparallelem Ausleger und rotes bei Querstellung sowie die Laterne am Ausguss. Die [Signalordnung von 1907, Abschnitt V, Signal 11](https://de.wikisource.org/wiki/Bekanntmachung,_betreffend_die_Eisenbahn-Signalordnung#V._Signal_am_Wasserkran.) nennt die Laterne über dem Ausguss und das rote Sperrlicht; dort ist das weiße Ruhelicht nicht mehr gesondert aufgeführt. Die gewünschte Weiß/Rot-Darstellung übernimmt das ältere Bild als bewusste Vereinfachung für den Zeitraum. Gehäuseform und Halter sind noch Annahmen. Für die Lesbarkeit der Kartenansicht wechseln die sichtbaren Glasflächen nach dem tatsächlichen Auslegerwinkel relativ zum örtlichen Gleis; die vier optisch unterschiedlichen Laternenseiten werden noch nicht separat rekonstruiert. Bereits Zwischenstellungen zeigen konservativ rot, vollständig gleisparallele Stellungen weiß. Daraus entsteht keine Hauptsignal- oder Fahrstraßenfreigabe.

**T11/G8.1 und Füllpunkte:** Der [Zander-HEBA-Katalog zur T11](https://zander-heba.de/epages/17786094.mobile/de_DE/%3BClassicView%3D1?ObjectPath=%2FShops%2F17786094%2FCategories%2FPreussische_DampflokomotivenGattungen%2FPreussische_Tenderlokomotiven%2FGattung_T_11) verweist für die oberen Wasserkästen auf Musterblatt XI.o.10; die genaue Zeichnung wurde nicht erworben. Der [Archivhinweis zur G8.1-Werkzeichnung](https://zander-heba.de/epages/17786094.sf/de_DE/?ObjectPath=%2FShops%2F17786094%2FProducts%2F10404) und die [Herstellerbeschreibung Märklin 88985](https://www.marklin.com/products/details/article/88985) ordnen den Tender pr 3 T 16,5 zu. Sie belegen nicht die exakten hier gewählten Lukenkoordinaten. Recherche 03.12.2026.

T11: Luken bei lokal x = −0,80 m, y = ±1,00 m, z = 2,50 m am Lokteil; G8.1: eine mittige Wasserluke bei x = −1,73062 m, y = 0 m, z = 2,585 m relativ zur Tenderteilmitte des modularen Modells. Diese Werte und die zusätzlich gezeichneten Deckel sind ausdrücklich vorläufige Grafikannahmen, keine vermessene Rekonstruktion. Die G8.1-Aufteilung in 35,6 % Tender und 64,4 % Lok an der unveränderten Gesamtlänge ist am vorhandenen Spriteübergang orientiert, kein historischer Längennachweis. Betriebsdaten, Gesamtfahrzeug-ID und Belegung bleiben erhalten. Die Teilgeometrie kann später anhand Maßzeichnungen korrigiert werden. Der Kranstandort 72 m vor dem Bw-Gleisende ist eine Anlagenentscheidung; der fahrzeugspezifische Halt wird daraus und aus dem jeweiligen Füllanker berechnet.

## Kleiner Kohlenbansen und Handbekohlung – Entwurf

[Hans A. Martens, „Sonderbauarten der Hebezeuge für den Eisenbahnbetrieb“, Polytechnisches Journal 319 (1904), S. 578 ff.](https://dingler.bbaw.de/articles/ar319162.html) beschreibt Handdrehkrane, zugeführte Kohlenhunde und das Entleeren durch Kippen um eine horizontale Achse. Dies begründet den gewählten Bewegungsablauf; der Artikel belegt keine maßgleiche Falkenrieder oder konkret preußische Anlage. [Schlotheim](https://www.bahnhof-schlotheim.de/page1/page5/page5.html) zeigt als Vergleich einen Bansen mit Bühne in der Gleislage von 1897; die späteren Fotos sind ausdrücklich jünger und zeigen keinen Kran. Das [Weinert-Verzeichnis, Artikel 3387 und 3244](https://weinert-modellbau.de/images/stories/pdf/preise2021-langform.pdf) bietet ergänzende Modellvergleiche für Handbekohlung, keinen Datierungsbeweis.

Der prozedurale Entwurf kombiniert zwei Bansenkammern, eine kleine Bühne und einen handbetrieben gedachten festen Kran. 7 × 5 m Bansenfläche, 4,2 m Ausladung und 5,4 m Auslegerhöhe sind gewählte Prüfmaße. Die Kohleoberflächen schließen seitlich zur Bodenplatte; der kippbare Hunt besitzt Boden, offene Oberseite, Wände und Rollen. Keine Bilder aus Quellen werden übernommen, keine Schlagschatten eingebrannt. Personal, Feldbahngleise für die Huntzuführung, genaue Traglast und Bedienkurbelmechanik sind noch vereinfacht.

T3-Kohlepunkt (−2,65/0/2,65 m) und T11-Kohlepunkt (−4,25/0/2,80 m) liegen vorläufig im hinteren Kohlenkasten; G8.1 (0,67938/0/3,26 m) relativ zum eigenen Tender, knapp über dem Scheitel des modellierten Kohlenvorrats. Werte beziehen sich auf die dokumentierten lokalen Fahrzeugachsen, sind visuelle Startwerte und keine aus Bauzeichnungen gewonnenen Maße. Der gefüllte offene Wagen auf dem daneben platzierten Gleis ist eine Aufstellprobe; Entladeweise und Bansenlogistik werden dadurch nicht historisch oder betrieblich vorweggenommen.

Die grafische Ausgestaltung ergänzt Bohlen/Stahlpfosten, gemauerte und steinerne Sockel, Geländer, Winde, Seilrolle und Hunt-Beschläge. Dabei bleiben die vorläufigen Konstruktionsmaße und Kohleanker unverändert. Diffuse Materialkacheln wurden anhand der bereits vorhandenen Stellwerks- und Sägewerksgrafik neu erzeugt; sie bilden keine historischen Oberflächenfotos ab. Farbgebung, Alterung und Befestigungsdetails sind gestalterische Vereinfachungen, keine maßstäbliche Rekonstruktion eines konkreten Bekohlungskrans. Erzeugung und finaler Prompt stehen in `docs/art/COAL_MATERIAL_PROMPT.md`.

Die operative Bekohlung verwendet als ausdrücklich gesetzte Spielannahmen einen Bansenvorrat bis 20 t, 8 t Anfangsbestand und einen 250-kg-Hunt mit 30 s Zyklusdauer. Dies sind keine aus einer historischen Bauzeichnung belegten Kapazitäts-/Leistungswerte. Der Zufluss erfolgt über offene Wagen auf einem parallelen Anliefergleis; W10 ist eine örtliche Handweiche ohne Stellwerkshebel. Der nachgezeichnete Sand-/Kiesrand und vereinzeltes Gras dienen dem grafischen Übergang, nicht einer vermessenen historischen Hofgestaltung.

## Neue Formsperrsignal-Grafik

Niedrige und mastgetragene Formsperrsignale verwenden einen gemeinsamen modularen Kopf. Die grafischen Halt-/Freibilder sind als Ve 3/Ve 4 im Signalbuch von 1935 belegt; ein früheres Einführungsjahr der konkreten Bauformen wird nicht behauptet. Die bewusst zugelassene Abweichung vom Spielzeitraum, moderne Modellvergleiche, Gestaltungsannahmen und die kameralesbare Anzeige stehen in [Formsperrsignale](art/FORMSPERRSIGNALE.md). Die betrieblichen Spielregeln bleiben unverändert.

## Niedriger Bahnsteig und Ausstattung

Der zeitgenössische Beitrag in [Organ für die Fortschritte des Eisenbahnwesens, 1884, Heft 5, S. 191](https://ekeving.se/ext/Organ/1884/05.pdf#page=31) behandelt Perronhöhen von 0,21 bis 0,38 m. Der historische Überblick im [Bahnsteighöhenkonzept der DB, ETR 05/2014](https://www.deutschebahn.com/resource/blob/6845746/52654276c4eebdd3e6d2219423424773/ETR-05_2014-Bahnsteighoehenkonzept-data.pdf) nennt 21 und 38 cm als jahrzehntelange Regelhöhen und die zusätzliche Regelhöhe 76 cm ab 1928. Für Falkenried wird ein niedriger Bahnsteig von 0,38 m gewählt, keine moderne Hochbahnsteigkante.

Die 10 × 4 m großen Kies-/Plattensegmente, 4 m langen Endrampen, 2 m langen Holzbänke, das 3,6 × 2,6 m große Wärterhaus mit Satteldach und die rund 3,94 m hohen Mastlaternen sind eigene gestalterische Prüfmaße. Sie bilden kein vermessenes KPEV-Normalblatt ab. Holzüberwege mit freien Spurkranzrillen und abgesenkten Zugängen nahe beiden Bahnsteigenden, Holzbohlenkanten mit H-Stahlhaltern am Kiesbahnsteig, Steinränder beim Pflaster, Kies, Bankgestell, heller Putz und dunkelgrüne Holzrahmen, Putzwände mit niedrigem Ziegelsockel, Satteldach mit Dachpappe, Holzrahmen, Fensterteilung, Dachrinnen und Laternenhaube sind stilisierte Material- und Formannahmen. Die Materialausarbeitung orientiert sich am vorhandenen Stellwerksbild; die schlichte Hausform bleibt eigenständig und ist kein Nachweis einer konkreten preußischen Wärterhausbauart. Neue diffuse Materialkacheln wurden anhand dieser Stilreferenz erzeugt; Maße, Bauteile und Anker bleiben eigener geometrischer Baukasten. Das Haus hat rund 2,63 m Trauf-, 3,50 m First- und 4,14 m Schornsteinhöhe über der Aufstellfläche. Herkunft und Prompts sind in `docs/art/PLATFORM_MATERIAL_PROMPTS.md` dokumentiert. Insbesondere Lampenbrennstoff und innere Leuchtentechnik bleiben unbestimmt; es wird kein elektrischer Anschluss behauptet. Der warme Schein ist eine Grafikvorschau, ohne Lichtsimulation oder automatische Nachtsteuerung.

Die Modellhöhe bezieht sich vereinfacht auf die gemeinsame Gelände-/Schienenebene der Karte; Schienenoberbau und Gelände werden hier nicht vertikal getrennt. Der Abstand der Bahnsteigkante zur Gleismitte bleibt 1,65 m auf dem geraden Gleis. Dies ist ein anlagenbezogener Spielwert, keine allgemeine historische Lichtraumregel. Das Wärterhaus steht auf dem Bahnsteig, nicht auf dem benachbarten Übergabegleis. Haltepunkte, betriebliche Freigaben und der alleinige operative Wasserkran im Bw bleiben unverändert.

Die dunkle Dachpappendeckung des Wärterhauses ist eine gestalterisch gewählte einfache Ausführung. Das [Polytechnische Journal, Band 318, „Kleinere Mitteilungen“](https://dingler.bbaw.de/articles/mi318is29.html) bespricht eine 1902 veröffentlichte Anleitung für Dachpappen-, Holzzement- und Kiespappdächer; dies belegt die zeitgenössische Verfügbarkeit, keine bestimmte Falkenrieder Bauart. Farbe, Bahnbreiten und Überlappungen sind Spielannahmen. Die feine mineralische Struktur verwendet dieselbe Materialkachel wie der Stein, mit eigener dunkler Farbabstimmung; es wird kein fotografisch erfasstes Dachpappenmaterial behauptet.

## Kleines Blockstellenhaus – Lab-Entwurf

Die beiden vom Nutzer verlinkten Fotos auf eisenbahn-sh.de bestimmen die Bauform des lokalen Entwurfs: [Blockstelle Lieth, erkennbares Namensschild](https://eisenbahn-sh.de/_data/i/upload/2023/05/12/20230512205032-f865a0c5-me.jpg) und [zweites Blockstellenhaus mit steilem Dach und Umgang](https://eisenbahn-sh.de/_data/i/upload/2023/04/30/20230430082728-7b1bd8db-me.jpg). Beide zeigen schmale zweigeschossige Backsteinbauten mit erhöhtem Bedienraum. Der Entwurf bietet flaches Satteldach und steiles Walmdach/Umgang auf gemeinsamem 3,80 × 3,60 m Grundkörper. Maße, Datierung und Zugehörigkeit zu einer bestimmten KPEV-Normalbauart sind nicht belegt; die jüngeren Fotozustände werden nicht unverändert als Zustand um 1920 ausgegeben. Details und Grenzen stehen in [Blockstellenhaus](art/BLOCKSTELLENHAUS.md). Beide Bauformen verwenden in Spielwelt und Lab dieselben Bauteile. Bkw zeigt die flache Satteldachform, Bk die um 90° gedrehte Form mit steilem Walmdach und gleisseitigem Umgang; genaue Maße, Lage und Rückseiten bleiben gestalterische Spielannahmen.

## Bahnhofstellwerke – Baukastenentwurf

Die [amtliche Denkmalwertbeschreibung zum 1912 errichteten Stellwerk Hemer](https://geoportal.iserlohn.de/geoportal_zus_data/DenkmalHemer_Daten/all_pdf/21.pdf) belegt die zeitgenössische Verbindung von hohem Ziegelunterbau, Fachwerk im Bediengeschoss und überstehender Ziegeldeckung. Die modularen Bahnhofstellwerke übernehmen diese allgemeine Funktionsgliederung und die Materialwirkung der bisherigen Stellwerksgrafik; Hemer wird nicht maßgleich rekonstruiert. Die zwei Größen, Walmdachform, Außentreppe und weitere Details sind eigene Spielannahmen. Quellen, Maße, Bauteile und Abnahmegrenzen stehen in [Bahnhofstellwerke](art/STELLWERK_BAUKASTEN.md). Die vier Bahnhofstellwerke in Spielwelt und Lab verwenden dieselben Definitionen: Fw/Fo die große, Ai/Bw die kompakte Form.

## Backstein-Empfangsgebäude

Gestalterische Vorlage ist [Auhagen, Bahnhof Krakow 11381](https://www.auhagen-shop.de/Bahnhof-Krakow/11381) mit der [Bauanleitung](https://www.auhagen-shop.de/media/f0/40/a6/1720456481/11381_Bauanleitung.pdf). Der Hersteller nennt Krakow am See an der Strecke Güstrow–Plau–Pritzwalk als Vorbild und betont Backstein mit hervortretendem Ziegelschmuck. Die Bauform verbindet unterschiedlich hohe Baukörper, helle segmentbogige Fenster und grüne Dachdetails. Für den Bautenstand um 1900 unterscheidet der Hersteller einen Holzanbau von einem späteren massiven Anbau.

Das Spiel übernimmt diese architektonischen Merkmale als eigene modulare Interpretation. Maße, Fensteranzahl, Farben einschließlich der ockerfarbenen Ziegelbänder, Gardinen, Form des optionalen verglasten Holzvorbaus, Dachdeckung, Uhrzeit und Zusammenstellungen sind gestalterische Spielannahmen, keine vermessene Rekonstruktion des Originals oder Behauptung einer KPEV-Normalbauart. Fotografien und Bausatzgrafiken werden nicht als Spielassets übernommen. Die drei angebotenen Größen und einzeln verfügbaren Baukörper verwenden gemeinsame metrische Bauteile und die vorhandenen Materialkacheln; Innenräume, Personal und zusätzliche Fahrgastabläufe sind nicht simuliert.

## Formvorsignale um 1920

Die gelbe Klappscheibe mit schwarzem Ring und weißem Außenrand, zwei Gelb-/Grünblenden und rot-weißem Mast folgt der ab 1910 eingeführten Doppellichtausführung. Zeitgenössischer Beleg, Nutzerreferenz, vereinfachte Blendenkinematik und eigene Entwurfsmaße stehen in [Formvorsignale](art/VORSIGNALE.md). Die Bedienbegriffe Vr 0/Vr 1 folgen der bestehenden Spieloberfläche. Eine gesonderte Langsamfahrtankündigung wird nicht dargestellt.

## Drehbare Weichenlaternen

Der modulare Laternenentwurf zeigt senkrechte Balken bei Geradeausfahrt sowie Richtungspfeil und rückseitige weiße Scheibe beim Abzweig. Eine zeitgenössische Beschreibung, der ergänzende spätere Zeichenvergleich und die Grenzen der eigenen Konstruktion stehen in [Weichenlaternen](art/WEICHENLATERNEN.md). Karte, Testgleis und Handbuch teilen die Bauteile und die Vierteldrehung. Die betrieblichen Weichenregeln bleiben bestehen.

## Örtlicher Handstellbock

Der modulare Handstellbock folgt dem zeitgenössischen Grundprinzip aus Handhebel, Gegengewicht in senkrechter Bewegungsebene und tiefer Zugstange. Die preußische Beschreibung von 1888, eigene Entwurfsmaße und die vereinfachte Kinematik sind in [Handstellbock](art/HANDWEICHE.md) dokumentiert. Der schwarz-weiße Gewichtsanstrich ist eine gestalterische Kennzeichnung und wird durch diese Quelle nicht belegt. Die Handweiche benutzt weiterhin die bestehenden Befahrbarkeits- und Sperrprüfungen.

## Gleisoberbau und Bettung

Schienen, Doppelschwellen, einfache Weichen und zugehörige Ausstattung verwenden gemeinsame metrische Bauteile. Eigene Entwurfsmaße, Profil- und Schwellenanordnung sowie bewusst vereinfachte Zungenbewegungen stehen unter [Holzschwellen und einfache Weichen](art/SLEEPERS.md). Sand im Bahnhof und leicht rostiger Schotter außerhalb, die Texturskalierung und die Materialentstehung sind unter [Sand- und Schotterbett](art/TRACK_BEDS.md) dokumentiert. Die Materialwahl und gestalterischen Maße sind keine Rekonstruktion einer bestimmten preußischen Oberbauvorschrift.

## Pw3-Spielausführung

Der Pw3-Baukasten folgt den vom Nutzer freigegebenen Modellfotos; sein 13,2-m-Spielmaß ist aus einem TT-Modellmaß abgeleitet und keine vermessene Musterblattrekonstruktion. Die für die Spielbauart weiterverwendeten 14,4 t Eigengewicht und 6 t Gepäckkapazität sind als Annahmen gekennzeichnet. Die ältere Katalogbeschreibung nach Musterblatt II a 1 wird für diese Form nicht als nachgewiesene Zuordnung weitergeführt. Details und Abgrenzung der Bildreferenzen stehen in [PW3_BAUKASTEN.md](art/PW3_BAUKASTEN.md). Der Austausch des bisherigen Bahnpostwagens gegen einen Pw3 hinter der Lok sowie der deterministische Gepäckwechsel sind bewusste Spielentscheidungen. Die Modellreferenz in späterer grüner Lackierung liefert Formdetails, keine KPEV-Farbbelege.

## Mechanischer Weichenantrieb – Testgleisentwurf

Der lokale Antriebsentwurf orientiert sich am älteren Rollenantrieb mit Seilscheibe und Zahnstange in den [DRG-Erläuterungen von 1927](https://www.ekeving.se/ext/DE/StellErl_1927/005.pdf#page=1). Die Quelle unterscheidet davon den 1919 eingeführten Winkelhebelantrieb. Der Entwurf ist eine vereinfachte ältere Bauform mit eigenen Modellmaßen; er wird in der einfachen Weichenprobe und an den fernbedienten einfachen Kartenweichen verwendet. Handweichen behalten ihren örtlichen Stellbock. Quellenvergleich, Anker, Bewegungszuordnung und Grenzen stehen unter [Mechanischer Weichenantrieb](art/MECHANICAL_DRIVE.md).

Die ergänzende [Doppeldrahtzugprobe](art/WIRE_TRANSMISSION.md) orientiert sich am selben Quellenabschnitt für Zug-/Nachlassdraht, Führungen und Umlenkrollen. Abmessungen, Rollenabstände und Leitungsanordnung sind eigene gestalterische Spielannahmen, keine rekonstruierte preußische Normalzeichnung. Die außenliegenden Spannwerke folgen dem Grundprinzip von Abbildung 69 auf Druckseite 71 derselben Quelle: zwei Gewichtshebel und getrennte Rollenwege mit 0,30 m Rollendurchmesser. Die Aufteilung in zwei versetzt aufstellbare Einzelgestelle je Leitungspaar sowie Gestell, Gewichte und übrige Maße bleiben eigene Entwurfsannahmen; Temperaturausgleich und Drahtbruch werden nicht simuliert. Testgleis und Kartenanlage teilen die Bauteile. Die gemeinsame 50-mm-Teilung je Doppelleitung orientiert sich an den Gruppenablenkungen auf Druckseite 59. Die optische Außenspannwerk-Regel ab 100 m bei Weichen und 200 m bei Signalen ist dagegen eine ausdrücklich eigene Spielannahme, keine belegte preußische Vorschrift. Leitungsverlauf, Führungsabstand, Schutzkanäle und Unterführungen sind kein historisch vermessener Lageplan.

## Zugschlusstafeln und Schlussscheibe

Die Tageszeichen folgen Signal 16a/16b der [Eisenbahn-Signalordnung von 1907](https://de.wikisource.org/wiki/Bekanntmachung,_betreffend_die_Eisenbahn-Signalordnung#Signal_16.): eine rote, weiß geränderte runde Scheibe bei einzeln fahrenden Lokomotiven; bei anderen Zügen zusätzlich zwei beidseitig sichtbare viereckige rot-weiße Oberwagenscheiben. Formdetails, eigene Entwurfsmaße, vorhandene Fahrzeughalter, vorläufige Ersatzanker und die Abgrenzung zu nicht dargestellten Nachtzeichen stehen unter [Tageszeichen am Zugschluss](art/TRAIN_TAIL_SIGNALS.md).

## T3-Spielausführung

Der aktuelle T3-Entwurf verwendet den [gemeinsamen Baukasten](art/T3_BAUKASTEN.md) mit vorläufig 8,701 m Spiel-LüP. Diese Länge und die leicht asymmetrische Achsteilung sind gestalterische Arbeitsmaße nach den Nutzerreferenzen; die übrigen Leistungs- und Vorratsdaten werden dadurch nicht einer neu nachgewiesenen historischen Bauausführung zugeordnet. Die Ventilsteuerung bleibt eine vereinfachte Gelenkstudie. Rauch und Dampf sind noch nicht dargestellt.

## Südliches Bahnsteiggleis und Kreuzungsfahrplan

Der Inselbahnsteig mit 8 m Gleisabstand, den Rechts-/Gegenweichen hinter den Bahnhofseinfahrten und den Halten zweier Personenzüge gegen 10:20 und 16:20 Uhr gehört zum fiktiven Spielbahnhof Falkenried. Gleisnummern, Zugnummern P 1901/P 1903 und Wartebindungen sind Spielplanung, kein rekonstruierter historischer Fahrplan. Haupt- und Sperrsignale verwenden die vorhandenen, dokumentierten Bauformen und Betriebsvereinfachungen. Geometrie, Bahnsteigbreite und Halttafelstandorte dienen dem maßstäblichen Zusammenspiel vorhandener Assets und sind kein Nachweis einer konkreten preußischen Bahnhofsnorm.

## T11-Baukastenentwurf

Der [T11-Entwurf im gemeinsamen Lab](art/T11_BAUKASTEN.md) orientiert sich an der preußischen BRAWA-Referenz 7502 und den ergänzenden Nutzerfotos. Achsfolge und Hauptmaße folgen der recherchierten Bauartübersicht; Detailmaße und sichtbare Gelenkstellungen bleiben vorläufig. Er besitzt eigene Vorlauf-, Kuppelrad-, Zylinder-, Heusinger-, Wasser- und Kohlenkastenbauteile. Die T3-Konstruktion wird nicht gestreckt. Der animierte Lab-Entwurf zeigt vorläufige Fahrwerkskinematik und Wasser-, Kohle- sowie Sanddeckel. Die modulare T11 ersetzt lokal die Spielgrafik und die Seitenansichten; neue Wasser- und Kohleanker folgen den sichtbaren Öffnungen. Maße und Gelenkstellungen bleiben vorläufig. Tests und Veröffentlichung stehen für den Abschluss aus.

## Sml/Ru: A4-Formstudie im Asset-Lab

Die lokale Studie orientiert sich am Rungenwagen der Verbandsbauart nach A4. [Zander-Heba](https://zander-heba.de/epages/17786094.sf/de_DE/?ObjectPath=%2FShops%2F17786094%2FCategories%2FGueterwagen%2FVerbandsbauarten1%2FRungenwagen) benennt dazu die Blätter A4, B31, B32 und B33; gelesen wurden die Produktbeschreibungen, keine erworbenen Maßzeichnungen. Der [Steiner-Länderbahnwagen](https://www.steiner-modellwerke.de/produkte-spur-1/waggons/rungenwagen-l%C3%A4nderbahn/) gehört zur älteren Bauart II d 5 und gilt nicht als deckungsgleicher A4-Beleg. Vorläufige Geometrie, abweichende Kataloglängen und offene Detailzuordnungen stehen in `docs/art/SML_BAUKASTEN.md`. Der Entwurf verwendet eigene prozedurale Bauteile und bestehende Materialien, keine fremden Bildpixel; er ist noch nicht abgenommen oder ins betriebliche Netz übernommen.

## G8.1 mit dreiachsigem Tender im Baukasten

Die abgenommene Spielgrafik orientiert sich an den vom Nutzer bereitgestellten Modellansichten und den im [G8.1-Quellenblatt](art/G81_BAUKASTEN.md) dokumentierten Hersteller-, Modell- und Zeichnungsreferenzen. Lok und Tender sind getrennte räumliche Baugruppen; die gesamte Länge über Puffer bleibt 18,29 m. Die vereinfachte Heusinger-Steuerung bildet sichtbare Bewegungszusammenhänge ab, keine vollständige historische Ventilberechnung.

Der zur optischen Abnahme gewählte Kuppelachsstand beträgt 5,525 m statt des historischen Richtmaßes 4,700 m. Detailmaße, innere Verbindung und Personalanker bleiben gestalterische Arbeitsmaße nach den Modellbildern. Die zwei kleinen Armaturen vor dem Führerhaus werden ohne gesicherte Funktionszuordnung dargestellt. Wasser- und Kohlepositionen folgen der sichtbaren Tendergeometrie und seiner eigenen Gleispose; die Segmentaufteilung von 35,6 % Tenderanteil bleibt eine grafische Annahme. Keine fremden Bildpixel, Rauchpartikel oder eingebrannten Bodenschatten werden übernommen.

## Zweiachsiger Pw mit Gepäckkisten

Die Spielausführung folgt in ihrer Form dem Pwg pr 14. Als Eigentümer eines erhaltenen Originals nennen die [Osnabrücker Dampflokfreunde](https://osnabruecker-dampflokfreunde.de/fahrzeuge/gueterwagen/) 8,50 m über Puffer, 4,70 m Achsstand, 10,8 t Eigengewicht, 4 t Ladegewicht und die Entstehung der Bauart ab 1914. [BRAWA](https://www.brawa.de/produkte/spur-h0/wagen/gueterwagen/49432-gueterzuggepaeckwagen-pwg-dr) nennt 97,7 mm für das H0-Modell, umgerechnet etwa 8,50 m. Diese Maße ersetzen im allgemeinen Pw-Katalogeintrag die zuvor zur Referenz unpassenden 11,3 m / 11,8 t / 1883. Die Modellkennung bleibt erhalten. Der gemeinsame Baukasten wird auch für den Katalogtyp Pwg verwendet. Seine Reihung direkt hinter der G 8.1 mit dem Dienstabteil zur Lok im Dg und Militärsonderzug ist eine bewusste Spielvorgabe; die geänderten Flotten verwenden Spielstandformat 50 ohne Migration.

Die drei Nutzerbilder ergänzen den Formvergleich. Eine Aufnahme ist als Brawa 49414, DR, Epoche IV beschriftet; spätere Anschriften und technische Umbauten sind keine Quelle für eine unveränderte preußische Ausführung um 1920. Die Anschrift Halle 4095 bleibt ein Grafikplatzhalter. Höhen, Breiten, Querschnitte und einzelne Beschläge sind weiterhin grafische Annahmen. Quelle, Bauteilaufteilung und Grenzen stehen in [PW_BAUKASTEN.md](art/PW_BAUKASTEN.md). Keine fremden Bildpixel werden übernommen; die drei Kistengrößen sind eigene prozedurale Gepäckmodule ohne neue Umschlagslogik.

## PwPost-Formvorlage Erfurt 2678

Für #132 wurde vom Nutzer die Form des Postwagens Erfurt 2678 als Grafikvorlage gewählt. [Osterthun](https://www.osterthun.com/0Laenderbahnen/Postwagen/2ax.post.preus.htm) listet ihn als Fleischmann 5811/4881, Post (b/8,5), und führt kombinierte Pw Posti Pr 84 getrennt. Die Modellreferenz belegt damit keine konkrete 11,85-m-PwPost-Bauart. Der Entwurf behält die vorhandenen Spielmaße und dokumentiert Achsstand, Höhen und Formübertragung als Annahmen im [Quellen- und Bauteilblatt](art/PWPOST_BAUKASTEN.md). Keine neue Vorbildvermessung, keine Übernahme fremder Bildtexturen und keine Änderung der Fahrzeugdaten. Recherche: 05.12.2026.

### Baumuster und Maße der Abteilwagen

`shared/coach-templates.ts` ordnet die spielbaren Abteilwagen festen Baumustern zu. Fahrzeugkatalog, Wagenbau, Animationen und Simulation lesen dieselben Längen und Laufwerksmaße. Alle Maße sind Meter, die Länge jeweils über Puffer.

| Spielgattung | Baumuster                                 | Baujahr ab |   LüP | Äußerer Achsstand |
| ------------ | ----------------------------------------- | ---------: | ----: | ----------------: |
| AB3          | AB3 Pr 89, I 5a                           |       1889 | 11,60 |              6,50 |
| B3           | I 11a, Vorortwagen                        |       1896 | 12,20 |              6,50 |
| BC3          | I 14, Ausführung mit Vereinslenkachsen    |       1891 | 12,20 |              7,50 |
| C3           | C3 Pr 91, I 18, Ausführung mit Lenkachsen |       1891 | 11,30 |              7,00 |
| D3           | D3 Pr 04, Ib 11                           |       1904 | 12,20 |              7,50 |

Die Normalienübersicht zu AB3 I 5a steht in der [Bauartentabelle](https://de.wikipedia.org/wiki/Abteilwagen#Übersicht_über_die_preußischen_Zwei-_und_Dreiachser). Für B3 I 11a und BC3 I 14 dient die [Zusammenstellung der preußischen Reisezugwagen, S. 1113 / PDF-Seite 66](https://www.spurweite-n.de/NDBPics/EBEL/KatalogEisenbahnen94.pdf#page=66) als Maßquelle; sie unterscheidet beim BC3 feste Achsen und Vereinslenkachsen. Die 1896 eingeführte B3-Ausführung besitzt fünf Abteile und keinen Abort; das matte Abortfenster entfällt deshalb auch im Modell. Für den C3 belegt der [VVM am Original nach I 18/I 19](https://www.vvm-museumsbahn.de/fz/C2/C230C391/c3pr91.html?env=vv) 11,30 m und 7 m Achsstand. Für den D3 nennt der [VVM, Ib 11](https://vvm-museumsbahn.de/?id=vv-C234) 12,20 m, 7,50 m, 26 Sitzplätze und zwei Aborte.

Die Vierachser verwenden gemeinsam die Serie D.I.21 (ABB / AB4), D.I.22 (ABCC / ABC4) und D.I.23 (CC): 18,55 m LüP, 12,25 m Drehzapfenabstand und 2,50 m Drehgestellachsstand. Der [VVM mit erhaltenem C4 Pr 02](https://vvm-museumsbahn.de/?id=vv-C221) nennt die einheitliche Serienlänge und die Laufwerksmaße. Die zuvor aus einer H0-Produktangabe hochgerechneten 19,58 m für AB4 sind verworfen; Modellmaße sind kein Nachweis der Originalmaße. Es werden keine Baujahre oder Maße der älteren 17,88-/18,15-/18,20-m-Serien mit dieser Serie vermischt.

Die äußere AB4-Gestaltung orientiert sich am [BRAWA-Modell 45261, Essen 411](https://www.brawa.de/fanwelt/online-museum/h0-museum/personenwagen-h0/45261-abteilwagen-ab4-kpev). Sieben Türen, die Form der Abteile und das Dach bleiben eine grafische Vereinfachung nach Modellreferenz. Auch die gemeinsame fünfteilige Kastengliederung der Dreiachser sowie die Abortanordnung beim CC sind keine exakten Musterblattrekonstruktionen. Insbesondere D3-Großräume und C3-Abteilteilung sind vereinfacht. Der Vierachser CC zeigt zwei statt fünf getrennt dargestellter Abortfelder. Diese Grenzen ändern nicht die jetzt belegten Längen und Achsabstände. Massen bleiben Spielannahmen; BC3-Sitzplätze, B3-Sitzplätze und D3-Stehplätze bleiben ausdrücklich Annahmen.

Länge und Achsstand werden getrennt abgebildet: Wagenkasten, Türen, Ladung, Anschriften und Anker folgen der Längenabbildung; die drei Radsätze, ihre Befestigungen und die animierten Speichen folgen dem Achsstand ohne veränderten Raddurchmesser. Beide Wagenorientierungen verwenden denselben Stand. Die geänderten Bestandsmaße verlangen Spielstandformat 53 ohne Migration; Modellkennungen bleiben erhalten.

### Katalogfamilie der vierachsigen Durchgangswagen

`shared/corridor-coach-templates.ts` definiert die vier Bauarten der eigenen Katalogfamilie. Die Schlüssel `ab4u`, `b4u`, `bc4u`, `c4u` sowie die Modellkennungen aus Gattungszeichen und Name sind die Anbindungsstellen für eigenständige 3D-Modelle. Die vorhandene Kennung des AB4ü bleibt erhalten. Die drei weiteren Typen werden zunächst ausschließlich im Katalog geführt; sie ergänzen keine Kaufangebote oder Zugreihungen. Die gemeinsame prozedurale Platzhalterdarstellung ist kein Vorbildmodell.

| Schlüssel | Gewählte Bauart           | Klasse   | Seit wann |      LüP | Belegstatus                  |
| --------- | ------------------------- | -------- | --------: | -------: | ---------------------------- |
| ab4u      | AB4ü Pr 09a, I.a.2a       | I./II.   |      1909 |  19,95 m | Länge nach Musterzeichnung   |
| b4u       | B4ü Pr 20, eiserne Bauart | II.      |      1920 |  20,40 m | Länge als Arbeitsannahme     |
| bc4u      | BC4ü Pr 09, I.a.5b        | II./III. |      1909 | 19,775 m | Länge nach Bauartenvergleich |
| c4u       | C4ü Pr 08, I.a.6a         | III.     |      1908 | 19,775 m | Länge nach Musterzeichnung   |

[Zander-Heba, Schnellzugwagen](https://zander-heba.de/epages/17786094.sf/de_DE/?ObjectPath=/Shops/17786094/Categories/Personenwagen/Schnellzugwagen) nennt für I.a.2a 19 950 mm. [Die Übersicht zu III.-Klasse-Wagen](https://zander-heba.de/epages/17786094.sf/de_DE/?ObjectPath=/Shops/17786094/Categories/Preussische_Musterzeichnungen/Personenwagen/Gruppe_Ia_Durchgangwagen_vier_und_sechsachsig/Durchgangwagen_3_Klasse) trennt I.a.6 mit 19,390 m, I.a.6a mit 19,775 m und I.a.6b mit 20,350 m. Diese Maße gehören zu verschiedenen Ausführungen und dürfen nicht pauschal auf die ganze Familie übertragen werden. [DM-Toys, Bauartenvergleich der preußischen Schnellzugwagen](https://www.dm-toys.de/de/blogartikel/die-neuen-preussischen-schnellzugwagen-von-fleischmann.html) bestätigt 19,775 m für BC4ü und C4ü um 1910. Die [Bauartenübersicht](https://www.modellbau-wiki.de/wiki/Preu%C3%9Fischer_Schnellzugwagen) ordnet AB4ü Pr 09a I.a.2a, BC4ü Pr 09 I.a.5b und den reinen B4ü erst der Bauart Pr 20 zu.

Der B4ü Pr 20 ist durch [BRAWA 45417](https://brawa-shop.de/products/h0-reisezugwagen-b4u-pr-20-p-st-e-v-hannover-04056) als eigene preußische Gattung belegt. Die [BRAWA-Anleitung zur eisernen Bauart](https://www.brawa.de/fileadmin/user_upload/produkte/downloads/bedienungsanleitungen/45422_BRAWA_BA.pdf) erläutert den Übergang von Holz- zu Stahlprofilen und die Weiterbeschaffung 1920–1922. Ihre H0-Längenangabe wird ausdrücklich nicht zum Originalmaß hochgerechnet. Bis ein vermaßtes B4ü-Pr-20-Originalblatt geprüft ist, bleiben seine 20,40 m sowie Leermasse und Sitzplatzzahl Annahmen im Katalog. Auch die Massen und Sitzplätze der anderen Durchgangswagen bleiben Arbeitswerte.

Der frühere AB4ü-Katalogeintrag verband 1892 mit 19,78 m, 42 t und 8/33 Plätzen aus dem [MIST4-Vortrag, Seite 24](https://www.mist-4.de/archiv/2011-07-vortrag-preuss-personenwagen.pdf#page=24). Dort passen die Gattungs- und Musterblattangaben nicht eindeutig zusammen. Die korrigierte Zuordnung verwendet deshalb die belegte 19,95-m-Ausführung I.a.2a; die übernommenen 42 t und 8/33 Plätze sind bis zur genaueren Prüfung als Annahmen gekennzeichnet. Die aktive Schnellzugflotte liest die Länge derselben Bauartdefinition.

## D-Zugwagen-Formstudie C4ü / BC4ü / AB4ü

Die Modellnummern Halle 02583 und 02857 sind laut [TT-Board-Modellübersicht](https://www.tt-board.de/forum/wiki/?title=Beheimatung-und-weitere-Daten-von-Reisezugwagen-Modellen-Epoche-1) C4ü Pr08 und BC4ü Pr08 von Tillig. Die Modellfotos dienen als Formvorlage; die gemeinsame Arbeitslänge 19,775 m stammt aus einem Vergleich der Wagenfamilie, die genaue BC-Unterbauart bleibt offen. Drehgestellzuordnung und weitere Maße sind Annahmen im [Quellen- und Bauteilblatt](art/EXPRESS_COACH_BAUKASTEN.md). Keine Änderung der vorhandenen Katalogdaten oder Übernahme fremder Bildtexturen. Recherche: 05.12.2026.

Die zusätzliche grüne I./II.-Klasse-Variante folgt der Nutzerabbildung des BRAWA-Modells Stettin 04282. Die [Osterthun-Modellübersicht](https://www.osterthun.com/0Laenderbahnen/Personenwagen/4achs/4ax.persw.preuss.htm) ordnet 45203 als AB4ü pr15 ein. Sieben breite Abteilfenster, zwei schmale Fenster links und ein schmales rechtes Endfenster bestimmen die Formstudie. Die Übernahme der gemeinsamen Außenmaße und eine symmetrische Gegenwand sind dokumentierte Arbeitsannahmen; die Modellabbildung belegt weder die vollständige pr15-Normalie noch das Katalogjahr 1892. Recherche: 05.12.2026.

### Bahnarbeiterwohnhäuser mit Nutzgarten

Der modulare Backsteinbau ist ein freier Milieu-Entwurf mit Materialien des Stellwerks, keine belegte preußische Normalbauart. Einzel-/Doppelhaus, Grundriss, Dachneigung und Gartengröße sind gestalterische Annahmen. Gemüsebeete, Holzschuppen, Lattenzaun, Regentonne und Wäscheleine dienen der historischen Atmosphäre; eine bestimmte Siedlung oder Hausnummer wird nicht nachgebildet. Maßannahmen, Bauteilstruktur und Grenzen stehen in [WORKER_HOUSES.md](art/WORKER_HOUSES.md).

Der Schnellzug fährt mit der modularen P8. Die T11 bleibt im regulären Personenzug; ihre Freigabe für D-/E-Leistungen bleibt eine bewusste Spielvereinfachung. Als Postwagen dient der fertig modellierte PwPost. Die gemischte Dg-Reihung mit 20 Wagen ist ein Spielwert, keine historische Sollzahl.

### P8 als lokaler Baukastenentwurf

Der stehende Entwurf im gemeinsamen Lab (`asset-lab.html?setup=p8`) folgt den drei vom Nutzer gelieferten Modellaufnahmen der K.P.E.V.-P8 2424 mit vierachsigem Kastentender, ohne Windleitbleche. Hoheitszeichen entfallen entsprechend der bisherigen Gestaltungsvorgabe. Quellen für Grundmaße: [Preußische P8](https://de.wikipedia.org/wiki/Preu%C3%9Fische_P_8), [Lokomotivdaten Hannover 2405](https://albert-gieseler.de/dampf_de/lokdaten16/lokdet164473.shtml) und [Loco-Info P8](https://www.loco-info.com/locomotive/10805?lng=de&t=Type). Länge über Puffer 18,585 m, Treibräder 1,750 m, Laufräder 1,000 m, Vorlaufdrehgestell-Achsstand 2,200 m und Tender 2’2’ T21,5 sind die Maßgrundlage. Achsfolge 2’C h2; Tender mit zwei zweiachsigen Drehgestellen.

Die Detailaufteilung von Rahmen, Pumpen, Leitungen, Führerhaus und Tenderkasten ist anhand der Modellfotos angenähert; ohne bemaßte Zeichnung dieser konkreten Lieferserie sind diese Detailmaße und Anker vorläufig. Drehgestelle, Speichen und Gegengewichte sind räumliche Bauteile; vorhandene Rad- und Kupplungsbauteile sowie die Lackmaterialien werden wiederverwendet. Der Entwurf enthält animiertes Gestänge und benannte Versorgungs-, Personal-, Licht-, Kupplungs- und Zugschlussanker. Das Modell ist in Spielbetrieb, Kaufkatalog und Seitenansicht eingebunden und ersetzt die vorläufige T11 im D-Zug. Lok und Tender folgen getrennt dem Gleis; Vorlauf- und Tenderdrehgestelle verwenden dieselbe gleisbezogene Drehgestellabtastung wie die Durchgangswagen.

Der verfeinerte P8-Entwurf verwendet das Führerhausbauteil der G8.1 mit eigener P8-Länge und Höhenlage, deren Wasserdeckel, Tendertüren, Zierlinien und durchbrochene Rahmenbleche als wiederverwendbare Komponenten. Die Heusinger-Gelenkberechnung und der geführte Kreuzkopfschuh stammen aus der T11-Konstruktion und erhalten ein P8-Maßprofil. Die vorhandenen Lokmodelle verwenden weiterhin ihre bisherigen Standardmaße. Dies erhöht die konstruktive Konsistenz, ersetzt aber keinen Maßbeleg der konkreten P8-Lieferserie.

Für den lokal korrigierten P8-Formversuch wurde der vordere Rahmen auf Nutzerwunsch um 0,25 m verlängert; der Abstand zwischen Lok und Tender wurde zusätzlich um 0,20 m vergrößert. Die Entwurfslänge beträgt daher vorläufig 19,035 m gegenüber dem Vorbildwert 18,585 m. Das Vorlaufdrehgestell sitzt mit 2,20 m Achsstand um die Zylindermitte (x = 6,655 m). Seine vordere Radkante liegt 0,235 m vor dem Rauchkammerende. Räder, Achswellen und Drehgestellrahmen besitzen einen gemeinsamen Elternanker mit eigenem Gierantrieb; zwei Schwenkproben stehen im Lab-Katalog. Beide Tenderdrehgestelle besitzen zusätzlich eigene Gierantriebe um ihre Drehzapfen; Räder, Achswellen und Rahmenbleche folgen jeweils gemeinsam. Die Lab-Stellungen „Kurve links“ und „Kurve rechts“ prüfen alle drei Drehpunkte unabhängig vom starren Lok- und Tenderkasten. Im Spiel folgen die Drehgestellwinkel und seitlichen Versätze den tatsächlichen Gleispositionen der Achsen.

Die P8-Lab-Kinematik verwendet eine gemeinsame Radphase mit um 90 Grad versetzten Lokseiten. Die kleineren Vorlauf- und Tenderräder leiten ihre Drehung aus derselben Wegstrecke ab. Kreuzkopf und Heusinger-Gestänge folgen dem P8-Profil der T11-Gelenkberechnung; dies ist eine konstruktive Näherung ohne vollständige Steuerungsmaße der konkreten Lieferserie. Sand- und Wasserdeckel besitzen eigene Scharnierbewegungen. Das reduzierte Gegengewicht nur an der mittleren Treibachse und die geschlossene rote Bremsverkleidung sind Gestaltungsvorgaben des lokalen Formversuchs, keine belegte vollständige Vorbildausführung. Wasser- und Kohleversorgung verwenden dieselben metrischen Tenderanker wie das Modell. Die vorläufige Entwurfslänge 19,035 m wird als bewusst abweichendes Grafikmaß auch in der Simulation verwendet und im Katalog als Annahme gekennzeichnet.
