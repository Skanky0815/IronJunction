# PwPost: Forminterpretation für Issue #132

## Vorlage und Maßannahmen

Die Seitenwand trägt je ein helles Schild mit schwarzem Reichsadler und darüber die goldene Aufschrift „Kaiserliche Post“ nach dem zweiten Detailfoto. Dieses Dienstzeichen ist unabhängig von der Lieferverwaltung. Es ersetzt den früheren Modelladler und das zusätzliche Reisezugzeichen. Karte und Porträt verwenden dieselben Masken und Anker.

Der Nutzer hat drei Modellfotos des grünen Postwagens Erfurt 2678 als Formvorlage für den Katalogeintrag `pwpost` gewählt. Erkennbar sind ein durchgehender Oberlichtaufbau, ein erhöhtes Bremserabteil an einem Ende, zwei paarige Seitentüren je Seite mit vergitterten Scheiben, goldfarbene Fensterfassungen, ein Briefeinwurf, seitliche schwarze Handläufe und durchgehende Trittbretter. Das andere Ende besitzt Tritte, Querbrett und diagonale Griffstangen.

[Osterthun, zweiachsige preußische Postwagen](https://www.osterthun.com/0Laenderbahnen/Postwagen/2ax.post.preus.htm) ordnet Erfurt 2678 dem Fleischmann-Modell 5811 beziehungsweise der Packung 4881 als `Post (b/8,5)` zu. Dieselbe Übersicht führt kombinierte Post-/Gepäckwagen `Pw Posti Pr 84` getrennt. Damit ist das gezeigte Modell kein Nachweis für die konkrete PwPost-Bauart in unserem Katalog. [Kulturerbe Rheinland-Pfalz, Preußischer Personenzug](https://kulturerbe.kreuz-rad-loewe.de/item%3Amuseumdigital%3A60787) belegt die Modellpackung und nennt den Postwagen 2678. Modellerscheinungsjahre sind keine Baujahre des Vorbilds. Recherche: 05.12.2026.

Der Entwurf überträgt die ausdrücklich gewählte Form auf die vorhandenen 11,85 m Länge über Puffer aus #132. Die Quelle `b/8,5` wird nicht als Länge über Puffer interpretiert. Ein Nachweis, dass diese Form zu den Katalogwerten 15,8 t und 5,2 t passt, liegt nicht vor. Achsstand 7,15 m, Wagenkastenbreite 2,8 m, Höhen, Türabstände, Fenstermaße und Detailgrößen sind Arbeitsannahmen für diese Grafikinterpretation, keine vermessene Zeichnung. Fahrzeugdaten, Preise, ID, Verfügbarkeit und Spielstände bleiben unverändert. Eine präzise Musterblatt-/Skizzenzuordnung bleibt offen; eine Jahreszahl wird nicht ergänzt.

Die Fotos dienen als Formreferenz. Es werden keine fremden Bilddateien als Textur übernommen. Oberflächen verwenden vorhandene gemeinsame Materialkacheln; Schrift und das vereinfachte Adlerschild sind prozedural. Für die eigenen Referenzfotos des Nutzers wird keine externe Lizenz behauptet. Kein Nachweis einer eigenständigen Bahnlackierung des kombinierten PwPost durch die Beschriftung Kaiserliche Post.

## Bauteile

`pwpost-spec` definiert die metrischen Parameter. `pwpost-chassis` verwendet den gemeinsamen grafischen Radsatz-/Federbaukasten mit zwei Achsen und gemeinsamen Puffern/Kupplungen; das ist eine bewusste schematische Wiederverwendung und keine Aussage über identische historische Fahrgestelle. Radaufstand und Puffermitten behalten ihre bestehenden Höhen. Aufbauten, Fenster, Oberlichter, Dach, Bremserabteil, beidseitige Treppen, Handläufe und Stirnseitenausstattung sind eigene Module. Alle Teile werden über den gemeinsamen Breitenstandard und dieselbe Platzierung abgebildet. Keine Rasterbilder oder Spiegelung des Gesamtwagens.

Die Seitentüren bestehen aus acht einzelnen Türblättern mit äußeren Scharnieren und lokalen Pivots. P01/P02 bieten im gemeinsamen Animationstest Öffnen, Schließen, Beladung und rollende Räder. P07 und P08 bleiben feste Detailansichten. Die Paketansicht verwendet die bestehenden Gepäckkisten an den beiden Ladebereichen. Im normalen Spiel bleiben die Ladetüren geschlossen, solange kein Post-/Gepäckdienst für diesen Wagen existiert. Die Radphase folgt der zurückgelegten Strecke bei 0,5 m Radradius; Stillstand verändert sie nicht.

Die Anker `coupling`, `couplingTrigger`, `buffer`, `wheel`, `tail`, `shunter`, `loading` und `cargo` werden aus denselben Modellparametern wie die zugehörigen Teile bestimmt. Schlusszeichen sitzen an modellierten Haltern an beiden Enden. Rangiererstandpunkte beziehen sich auf die seitlichen Trittbretter bei 0,8 m Höhe und vorhandene Handläufe; sie sind grafische Kontaktpunkte, keine historische oder betriebliche Freigabe. Die gemeinsame Rangierpersonalplatzierung liest diese Anker und wendet dieselben Bedingungen wie bei den übrigen Wagen an.

## Gemeinsames Testgleis

`/asset-lab.html?setup=pwpost` verwendet den bestehenden Katalog, Auswahl, Platzierungsbedienung und Ankeranzeige. P01/P02 zeigen beide Ausrichtungen, P03/P04 die Seitenansichten, P05/P06 die Stirnseiten und P07 offene Türen mit Paketen. Stellwerk und C3 sind im selben metrischen Maßstab als Stil- und Größenvergleich enthalten. Alle Darstellungen verwenden `placedPwPostParts`; es gibt keine getrennte Vorschaukopie.

Karte, Katalog, Inspektor und Lab verwenden denselben Baukasten. Die offenen historischen Maße und das schematisch wiederverwendete Untergestell bleiben dokumentierte Annahmen.

## Zugang zum Bremserabteil

Am Bremserende endet der breite Wagenkasten einschließlich Boden und Hauptdach bei `cabEnd`. Der Raum vor dieser Stirnwand bleibt für den Aufstieg frei. Seitliche Trittbretter bei 0,8 m führen zu vier Stufen bei 0,94/1,24/1,54/1,84 m; der obere Absatz und die Türschwellen liegen auf 2,12 m. Stufen und Wangen liegen außerhalb der breiten Seitenwände. Der zweite Tritt liegt oberhalb der Rahmenoberkante. Der Boden des großen Kastens ragt nicht in den Treppenlauf.

Das Bremserhaus besteht aus einem eigenen Boden, Stirnwänden, schmalen seitlichen Türpfosten und Sturz. Die beiden Seitentürblätter sind getrennte Bauteile mit lokalen Scharnieren und Griffankern. Der offene Lab-Zustand P08 zeigt Zugang und Türöffnung; es ist eine statische Prüfansicht, keine neue Betriebsfunktion. Maße dieser Zugangsinterpretation bleiben mangels Maßzeichnung Annahmen.

## Schlusszeichen und Wagenprobe

Am Bremserende sitzen die beiden Schlusszeichenhalter an den breiten Wagenkastenecken hinter dem Aufstieg, bei x = `cabEnd − 0,08`, y = ±1,15 m und z = 3,19 m. Kurze metallische Haltearme verbinden sie mit der Stirnwand. Die gemeinsame Funktion `postTailAnchor` bestimmt Halter und Anker; am anderen Ende bleiben die Halter an den breiten Kastenecken. Die vorhandene Schlusszeichenplatzierung erkennt das Modell als PwPost und liest dieselben Bauteilanker.

Die lokale Entwicklungsansicht `/?aufstellung=pwpost&fahrplan=aus&kulisse=aus` zeigt einen beladenen PwPost mit geöffneten Ladetüren, C3, B3 und Pw3 auf Gleis 4. Die Abstände ergeben sich aus den vorhandenen Kataloglängen mit 3 cm Pufferabstand. Am freien Bremserende des PwPost sind die vorhandenen oberen Schlusstafeln und die Pufferscheibe aus der gemeinsamen Schlusszeichenlogik montiert. Der gemeinsame GPU-Hub setzt Wagen und Zeichen auf Schienenhöhe; die drehbare Kamera und der Tiefenpuffer zeigen die Modelle aus beiden Blickrichtungen.

Diese Szene ist eine reine lokale Grafikaufstellung nach dem bestehenden Muster `pw-map-review`, ohne zusätzliche Fahrzeuge im gespeicherten Bestand oder neue Betriebsfreigaben. Diese Vergleichsszene ist vom normalen Fahrzeugbestand getrennt. Die zusätzliche Aufstellung `aufstellung=pwpost-spiel` beschafft einen PwPost über reguläre Commands, löst seine Lieferung aus und hängt ihn zusammen mit den vorhandenen Güterwagen an die T3. Die Spielstandprüfung validiert den vollständigen Bestand und die Beschaffung.

Die geschlossenen Ladetürblätter treffen sich ohne offenen Mittelspalt. Die Fensterpfosten der Bremserhaustüren sind geschlossen. Unter dem Bremserhaus liegt auf dem Unterbau ein schwarzes Blech zwischen den beiden Treppenläufen. Die kleine helle Einwurffläche am Seitenfenster entfällt; der dunkle Einwurfschlitz bleibt. Bei Beladung stehen in beiden Ladebereichen zweilagige Kistenstapel innerhalb des Wagenkastens; die leere Variante enthält keine Kisten.

## Renderer und Beschaffung

Die Stirnseitenfüllungen liegen 18 mm unter der Dachkurve, damit die unterschiedlich unterteilten Rundungen keine grünen Kanten durch die Dachhaut zeichnen. Dachmaße und Wagenhöhe bleiben erhalten.

Der GPU-Renderer hält Wagenkörper, Pakete, Ladetüren und Speichen in getrennten Gruppen. Die kanonischen Flächen des geschlossenen Modells und die Paketbauteile werden wiederverwendet. Geänderte Radphasen erneuern ausschließlich die Speichen; geänderte Türwinkel bauen nur die acht Türblätter. Unveränderte Zustände erneuern keine Geometrie, Beladungswechsel schalten nur die Paketgruppe um. Der Wagenkörper bleibt erhalten. Die CPU-Lab-Ansichten zeichnen bei einer veränderten Animationsstellung dieselben metrischen Teile gemeinsam neu, damit Dach, Pakete und geöffnete Türen korrekt verdeckt werden. Diese CPU-Vorschau ist vom GPU-Laufzeitpfad getrennt; die Modellteile sind identisch. Neue Rasterbilder entstehen nicht.

`pwpost-vehicle` liefert Erkennung und Treffergrenzen; `world-view-pwpost` verwendet denselben Auswahlfarbwert wie die übrigen Fahrzeuge. `PwPostPortrait` zeichnet die gemeinsamen Bauteile im Katalog und Inspektor. Die vorhandenen Katalogmaße bleiben 11,85 m, 15,8 t und 5,2 t Kapazität. Die Beschaffung bietet den PwPost zum vorhandenen Personenwagensatz an: 17.400 M Kaufpreis und 5 M Unterhalt pro Tag. Er wird leer geliefert, kann rangiert und gekuppelt werden und hat keine eigenen Post- oder Gepäckaufträge. Die Anleitung zur Beschaffung erklärt diese Einschränkung im Handbuch.
