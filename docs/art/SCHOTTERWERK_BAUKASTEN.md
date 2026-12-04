# Schotterwerk im Gebäudebaukasten

Lokal abgenommene Gesamtanlage im Spiel und im gemeinsamen Testgleis unter `/asset-lab.html?setup=quarry-loading`.

## Bauform und Quellen

Eigenständiger Entwurf eines kleinen Brecher- und Verladewerks: Brecherhaus mit massivem Untergeschoss und verputztem Fachwerkaufbau (8 × 7 m, Traufe 8 m, First 9,8 m), angebaute niedrigere Maschinenhalle (12 × 6 m), aufgeständerte gedeckte Galerie sowie drei hölzerne Vorrats- und Verladebunker mit trichterförmigen Böden und kurzen eisernen Schurren. Der Gesamtwerkentwurf benötigt etwa 41 × 23 m einschließlich Hoffläche und projizierter Aufbauten. Warmweißer Putz wie am Bahnsteighaus, dunkles Fachwerk, ein niedriger Ziegelsockel und rote Ziegeldächer wie an den Stellwerken bilden die Gebäudeoberflächen. Die Bunker behalten ihre Holzverschalung. Es gibt keine zusätzlichen grauen oder grünen Konturlinien und keine eingebrannten Bodenschatten.

- [Landesdenkmalpflege Hessen – Steinbruch Geilshausen](https://denkxweb.denkmalpflege-hessen.de/48763/), geprüft über den [amtlichen Geodateneintrag](https://www.geoportal.hessen.de/spatial-objects/342/collections/denkx%3Aflaechendenkmal/items/flaechendenkmal.LFDH23267004876303?f=html): beschreibt holzverschaltes Fachwerk auf massivem Untergeschoss und eine erste dampfbetriebene Brecheranlage von 1921. Die Datierung liegt ausdrücklich knapp nach der Spielzeit und belegt keine identische Anlage vor 1920.
- [Gemeinde Körle – Basaltwerk](https://koerle.de/archive/166): funktionaler Vergleich zu Brecheranlage, Feldbahn und Rohstoffzuführung; die dort beschriebene Seilbahn von 1924 wird nicht in den Entwurf übernommen.
- Das bisherige Schotterwerk und das vorhandene Stellwerk stehen als optische Spielreferenzen neben dem Entwurf. Die alte lange Halle wird nicht als konkrete historische Brecherbauart ausgegeben.

Die Komposition und Maße sind frei gewählt, keine Rekonstruktion und keine KPEV-Normalbauart. Innere Maschinen, mechanischer Kraftfluss, Steinbruch, Höhenstaffelung des Geländes sind noch nicht dargestellt. Beim seitlichen Entwurf ist die Bunkerfüllung statisch und hängt nicht von den Spielbeständen ab. Die seitliche ältere Lab-Aufstellung bleibt ein Größenvergleich; im Spiel steht die abgenommene Gesamtanlage über dem geraden Verladegleis.

## Baukasten und Anker

Gesamtanlage, Brecherhaus, Maschinenhalle und Verladebunker sind über den zentralen Objektkatalog verfügbar. Die metrische Definition liegt in `src/rendering/quarry-model.ts`, die gemeinsame geteilte Darstellung der Gleisverladung für Lab und Spiel in `quarry-overhead-drawing.ts`. Die Gebäudedächer verwenden dieselben Ziegelreihen und Firstabschlüsse wie die Stellwerke; die Schutzhauben der Förderbänder bleiben dunkel. Vorhandene WebP-Materialkacheln werden geteilt, die statische Lab-Ansicht wird mit 64 px/m zwischengespeichert.

Der Wurzelanker `quarry` besitzt `ground`, `crusher`, `loading`, `entrance` und `selection`. Dachbauteile besitzen `ridge` und `eave`; jeder einzelne Bunker besitzt `outlet` und `fill`. Anker sind vorläufige grafische Montagepunkte und lösen keine neuen Betriebsbefehle aus. Alle Bauteile drehen im metrischen Raum vor der gemeinsamen Höhenprojektion, statt ein fertiges Gesamtbild zu drehen.

## Abnahmeaufstellung

- ST01: neuer Gesamtentwurf.
- Q01: bisheriges Schotterwerk.
- SW01: neuer Stellwerk-Baukasten.
- S01: verbindliche alte Stellwerksreferenz.
- O01: offener Güterwagen am Testgleis zum Größenvergleich.

Lokal visuell geprüft wurden die gerade Ansicht, 20° und die Gegenrichtung 200°. Die Browserkonsole zeigte keine Fehler. Größe zum Wagen, Materialton, Dach, Verdeckung und Bauteilübergänge sind Gegenstand der gestalterischen Abnahme. Für Tests oder Veröffentlichung ist dieser Entwurf noch nicht freigegeben.

## Verladung über dem Gleis: lokale Animationsprobe

Unter `/asset-lab.html?setup=quarry-loading` steht die zusätzliche, noch nicht freigegebene Gleisverladung. Die isolierte Versuchsbaugruppe `quarry:overhead` bleibt separat im Katalog verfügbar; VL01 verwendet inzwischen die ausgearbeitete Gesamtanlage. Die seitlichen Schütten und die bisherige Gesamtanlage bleiben als Vergleich und Rückfalllösung erhalten. Die Vorlage ist das vom Nutzer verlinkte [EEP-Modellbild](https://eepshopping.de/artikel_pic/pic_artikel_med/V11NPB10051_kl.jpg): Trichterbunker auf hohem Tragwerk über einem Gleis. Das Bild dient nur als räumliche Funktionsreferenz, nicht als Nachweis einer historischen Datierung. Die Bunker behalten die bisherigen Holzmaterialien; Förderbänder und verputzte Gebäude ergänzen die nachfolgend beschriebene Gesamtanlage.

Drei Bunker stehen auf zwei Stützenreihen bei y = ±2,7 m. Die freie Höhe unter den Ausläufen beträgt nominell 6,5 m, unter der verschiebbaren Schieberplatte 6,48 m. Vordere und hintere Stützen sind getrennte Zeichenlagen. Hintere Stützen liegen unter den Fahrzeugen, die Bunker über ihnen; die vorderen Stützen und Längsverbände schließen die Darstellung als vorderste Lage ab. Geometrie, Stockoberflächen, Schieber und Auslauf entstehen im metrischen Raum vor der gemeinsamen Höhenprojektion. Die sichtbaren vorderen Bunkerwände verdecken tiefer liegende Vorratsoberflächen. Ein bei jeder Drehung neu aufgebautes, danach wiederverwendetes Paket aus drei statischen Ansichten verhindert den wiederholten Aufbau der Tragwerksgeometrie pro Animationsbild.

VL01 aktiviert den kontextabhängigen Animationstest mit Grundstellung, offenem Schieber, fertiger Verladung und einer 12-s-Zeitleiste. Nur der mittlere Bunker ist animiert. Ein passender offener Wagen muss innerhalb von 0,6 m um den mittleren Auslauf stehen und annähernd gleisparallel ausgerichtet sein; Gegenrichtung ist zulässig. Die Darstellung öffnet den Schieber, zeigt bis zu 48 deterministisch bewegte Schotterkörner, reduziert den Bunkervorrat und erhöht die gezeichnete Wagenladung bis 80 %. Danach schließen Schieber und Materialfluss. Der Auftreffpunkt wird aus dem bestehenden Innenraum der Wagengrafik abgeleitet. Ohne passenden offenen Wagen bleiben Schieber und Schüttstrahl gesperrt.

Die Mengen sind normierte grafische Vorschauwerte, keine Tonnen und keine betriebliche Massenbilanz. Die Probe verändert weder Spielstand noch Fahrzeugbestand, Ladung oder Produktionslogik. Im Lab bleiben die Mengen reine Vorschauwerte. Im Spiel werden Warenbuchung und Positionierung aus dem bestätigten Einzelverladeauftrag dargestellt. Schüttstaub, Förderbandbewegung und eine eigene Bunkerwirtschaft sind nicht umgesetzt. Die freie Höhe ist eine Entwurfsentscheidung, keine historische oder betriebliche Lichtraumfreigabe.

Manuell im Browser geprüft: vollständiger Verladezyklus einschließlich Öffnen und Schließen, steigende Ladung, 0° und 180°, statische Geometriewiederverwendung während der Animation, ein O-Wagen darunter sowie T3 und gedeckter G-Wagen als separate Durchfahrtsproben. Ohne O-Wagen erscheint die Sperrmeldung. Die Browserkonsole blieb bei der Animationsprüfung fehlerfrei.

## Gesamtwerk um die Gleisverladung

Die Abnahmeaufstellung der Silo-Verladung zeigt jetzt `quarry:overheadPlant`: dieselbe animierte Gleisverladung mit rückwärtigem Brecherhaus, niedriger Maschinenhalle und gemauertem Schornstein. Die Gebäudeteile werden aus denselben Definitionen wie beim ersten Schotterwerkentwurf zusammengesetzt; verschobene Baugruppen erhalten ihre lokalen Fenster, Türen, Dächer und Materialdarstellung. Rohmaterialhaufen mit flacher Kuppe und eine niedrige Rückhaltewand ergänzen den Hof. Eine geneigte Leiter am freien rechten Laufstegende führt außerhalb der Pfosten und der Gleisdurchfahrt zu einem kurzen bündigen Austritt. Der Fußpunkt liegt bei (9,4; −2,95; 0,2), der Austritt bei (7,3; −2,95; 9,15); die Holme reichen als Handgriffe über die Laufstegoberkante. Die Anlage steht am verlängerten geraden Verladegleis mit dem mittleren Auslauf bei (1710; 540).

Der vorbereitete Materialweg führt von einer niedrigen Rohmaterialaufgabe über ein kurzes Zubringerband zum Brecher, von dessen seitlichem Auslauf über ein ansteigendes Band zur Verladung und dort über ein horizontales Verteilerband mit drei Einläufen in die Bunker. Die Förderbänder besitzen getrennte Bandflächen, Endrollen, Träger mit diagonalen Ausfachungen, Stützen und metrische Ein-/Auslaufanker. Seitliche Holzverkleidungen beruhigen die sichtbare Konstruktion; die ansteigenden Bänder besitzen dunkle Schutzhauben. Anfang und Ende bleiben offen, das Verteilerband ist oben zur Aufgabe offen. Das Verteilerband trägt sich oberhalb der Bunker; seine Stützen enden auf der Bunkerkonstruktion und reichen nicht in das Gleis. Die Anlagengeometrie ist statisch, die bisherige Schieber-/Schüttanimation bleibt am mittleren Auslauf aktiv. Materialtransport auf den Förderbändern, Befüllung der Bunker und die innere Maschine sind noch nicht animiert.

Die Gesamtanlage, die isolierte Gleisverladung und das Förderband-/Aufgabemodul bleiben als eigene Einträge im zentralen Katalog verfügbar. Statische Gebäude und Förderbänder teilen die zwischengespeicherten Zeichenlagen der Verladung; sie werden während des Schüttvorgangs nicht erneut konstruiert. Die Bodenflächen bleiben vom Gleis getrennt und besitzen weiterhin keine Bodenschatten. Die Gestaltung enthält keine ergänzenden grauen oder grünen Konturen.

## Betrieblicher Ablauf

Der betriebliche Einstieg ist ein Fahrauftrag durch Klick auf die Verladung bei ausgewähltem Zugverband. Die Lok positioniert passende offene Wagen nacheinander unter einem aktiven Auslauf. Verladen wird ausschließlich im Stillstand; nach geschlossenem Schieber wird der Verband um die erforderliche Wagenlänge vorgezogen oder zurückgedrückt. Bereits volle und ungeeignete Wagen werden übersprungen. Vorrat, Kapazität und bestehende Fahrweg-/Signalprüfungen begrenzen den Vorgang, „Anhalten“ unterbricht ihn sicher. Die Fortschrittsanzeige nennt den aktuellen Wagen und die verladenen Tonnen. Dieser Ablauf ist lokal implementiert.

Die Abnahmeaufstellung enthält zusätzlich S01 als getrennte Stellwerks-Stilreferenz bei gemeinsamem Maßstab. Für die größere Anlage kann das Testgleis bis 4 px/m herauszoomen. Lokal wurden Gesamtaufstellung und Bandanschlüsse in der geraden Ansicht, die Verdeckung in Gegenrichtung und ein Schüttzustand mit Wagenfüllung geprüft. Die Konsole blieb dabei fehlerfrei.

Die verputzten Stirnseiten von Brecherhaus und Maschinenhalle besitzen nun durchgehende Mittelpfosten, Eckpfosten, Riegel sowie zwei schräge Streben unter der Traufe und im Giebel. Diese Darstellung teilt sich der ursprüngliche Gebäudebaukasten mit der Gesamtanlage. Gerade und schräge Ansicht sowie ein Schüttzustand wurden nach der Anpassung lokal angesehen.

Die Förderbandübergaben sind an den Bunkermitten ausgerichtet: Das ansteigende Band endet über dem ersten Bunker bei (−4,5; 0; 11,1), das offene Verteilerband läuft darunter auf z = 10,6 entlang derselben Bunkermitten. Drei kurze senkrechte Einläufe verbinden es mit den Bunkern. Die hoch liegenden Bänder werden über den Vorratsflächen gezeichnet, damit ihre Enden nicht irrtümlich hinter den Trichtern verschwinden.

Die Bandanker auf der Hausseite liegen innerhalb des Brecherhauses. Sichtbare Bandgeometrie endet an dunklen, holzgerahmten Wanddurchführungen: westlich die Rohmaterialzufuhr und östlich der Auslauf zur Verladung. Hauben reichen bis in die Öffnungen, innen liegende Bandstücke und Endrollen bleiben verborgen. Das rückwärtige Zubringerband liegt bei entsprechender Ansicht hinter Haus und Dach. Putz statt Holzverschalung und rote Ziegeldeckung sind eine bewusste gestalterische Abweichung vom beschriebenen historischen Vergleichsobjekt, keine neue Aussage über dessen Aussehen.

Das Dach des großen Brecherhauses und die herausragenden Schornsteinköpfe liegen in einer abschließenden Zeichenlage über den Förderbandgehäusen. Das Dach des kleinen Maschinenhauses wird dagegen vor den Förderbändern gezeichnet und liegt damit darunter. Dadurch verschwindet der Anschluss unter dem großen Dachüberstand, während das Band über dem kleinen Dach sichtbar bleibt. Roh- und Feinguthaufen stehen seitlich außerhalb der Bandachsen; ihre Flächen werden vor den Bändern gezeichnet. Der Rohmaterialhaufen liegt neben der niedrigen Aufgabe, der kleine Feinguthaufen auf der freien Hoffläche rechts vom Brecher.

Der Schotter besitzt eine eigene Materialkennung `quarryBallast`: kühles gebrochenes Grau, gröber dargestellte vorhandene Materialkörnung und ein zurückhaltender neutralgrauer Farbauftrag. Das betrifft Halden, Rohmaterialaufgabe, Bunkerinhalte, Schüttstrahl und die Schotterladung im O-Wagen; die sandige Hoffläche bleibt davon getrennt. Zusätzliche längs laufende Metallholme und diagonale Trägerlinien an den verkleideten Förderbändern entfallen. Sichtbare Endrollen sind dunkel und erhalten keinen hellen Rand.

Der Schotterstrahl liegt als erste Lage oberhalb der Fahrzeuge, aber unter Bunkerkörpern, Ausläufen, Schiebern und vorderen Stützen. So fällt er sichtbar auf die Wagenladung, ohne vor den Trichterflächen durchzuscheinen.

Maschinenhaus und großes Brecherhaus besitzen je einen dunkelbraunen, rußig wirkenden Ziegelschornstein mit schwarzer Mündung. Beide teilen eine eigene Materialtönung, sodass andere Ziegelbauteile ihren bisherigen Farbton behalten. Die sichtbaren Schornsteinwände setzen an der jeweiligen Dachfläche an und werden über der Ziegeldeckung gezeichnet.

Die Haube des langen ansteigenden Förderbands besitzt keine quer laufenden äußeren Bänder mehr. Verdeckte Mitnehmerleisten werden unter geschlossenen Hauben nicht gezeichnet, damit sie bei der Flächensortierung nicht als graue Streifen durch die Dachfläche scheinen. Am offenen Verteiler bleiben die sichtbaren Banddetails erhalten.

## Platzierung im Spiel

Der Anschluss führt über `mineLead` zur örtlichen Handweiche W11 bei (1620; 540). Das gerade Verladegleis `mine` reicht 190 m bis (1810; 540), das Abstellgleis `mineSiding` schwenkt über 110 m auf 10 m Abstand nach Süden aus und endet bei (1810; 550). Beide enden mit Prellbock und Haltscheibe. W11 gehört zu keinem Stellwerk, wird nicht automatisch umgestellt und nutzt dieselben Belegungs- und Reservierungssperren wie die Bw-Handweiche. SpM bleibt vor W06 auf dem Anschluss-Zufahrtsgleis.

Der mittlere Bunker steht 90 m hinter W11 und 100 m vor dem Gleisende; die Haltscheibe verkürzt den nutzbaren Vorlauf um 10 m. Hintere Stützen und Hof liegen unterhalb der Fahrzeugdarstellung, Bunker und vordere Stützen darüber. Spiel und Lab verwenden dieselben Bauteile. Im Spiel steuert der bestätigte Einzelverladeauftrag Schieber, Materialfluss und wagenweises Nachrücken. Schotter-Ladearbeiten erfolgen ausschließlich unter dem mittleren Auslauf; das Abstellgleis hat keine eigene Ladezone. Wegen der geänderten Netztopologie beginnt das Spiel mit Format 43 neu; ältere Spielstände werden wie vorgesehen abgewiesen.

## Anbindung der Animation

Das Spiel verwendet dieselben Schieber- und Bunkerbauteile wie das Testgleis. Der Tonnenbestand des Schotterwerks steuert die Füllflächen aller drei Bunker; diese Aufteilung ist rein grafisch. Der bestehende Schotterauftrag steuert die echte Wagenladung und die Dauer. Öffnen und Schließen haben eigene bestätigte Phasen; Schüttkörner erscheinen ausschließlich bei zulässiger Warenbewegung. Der sichtbare Auftreffpunkt wird aus dem gemeinsamen Wageninnenraum abgeleitet und folgt beiden Fahrzeugausrichtungen. Ein Abbruch stoppt den Materialfluss sofort, schließt den Schieber und erhält die Teilbeladung.
