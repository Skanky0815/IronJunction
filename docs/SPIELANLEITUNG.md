# Spielanleitung

IronJunction · Rail & Freight ist ein Eisenbahnbetriebsspiel im Preußen der Zeit um 1920: mit der T3 rangieren, Wagen zustellen und beladen, wiederkehrende G8.1-Übergaben abfertigen und die T11 am Bahnsteig empfangen. Mechanische Hebelstellwerke, Formsignale, Bremswege und Fahrstraßen sichern den Betrieb. Manuelle und automatische Stellwerksbedienung sind verfügbar.

Der aktuelle Stand ist ein spielbarer Prototyp. Die Bedienung der Stellwerke im Detail beschreibt die [Stellwerksanleitung](STELLWERK.md).

## Inhalt

- [Bahnhof Falkenried](#bahnhof-falkenried)
- [Karte und Ansicht](#karte-und-ansicht)
- [Stellwerke und Signale](#stellwerke-und-signale)
- [Fahren mit der T3](#fahren-mit-der-t3)
- [Kuppeln und Teilen](#kuppeln-und-teilen)
- [Rangieraufträge](#rangieraufträge)
- [Lokdienst: Reparatur und Versorgung](#lokdienst-reparatur-und-versorgung)
- [Wagenaufträge und Ladearbeiten](#wagenaufträge-und-ladearbeiten)
- [G8.1-Übergabezug](#g81-übergabezug)
- [Personenverkehr mit der T11](#personenverkehr-mit-der-t11)
- [Durchgangsverkehr und Überholungen](#durchgangsverkehr-und-überholungen)
- [Kassenbuch](#kassenbuch)
- [Zeit, Protokoll und Spielstände](#zeit-protokoll-und-spielstände)

## Bahnhof Falkenried

Der vorbereitete Bahnhof **Falkenried** enthält vier Bahnhofsgleise, zehn stellbare Weichen, vier örtliche Hebelstellwerke, zwei Industrieanschlüsse, eine erreichbare Lokstation mit Reparatur, Kohle und Wasser, eine preußische T3 und sechs kurze offene/gedeckte Güterwagen der Zeit um 1920. Eine G8.1 kann zusätzlich mit sechs Wagen aus Lindenau angefordert werden. Güterwagen bleiben einzeln mit stabiler Identität erhalten.

### Gleise

- **Gleis 1** ist die gerade Durchfahrt mit Bahnsteig.
- **Gleis 2 – Übergabe I**, **Gleis 3 – Übergabe II** und **Gleis 4 – Übergabe III** liegen parallel darüber und sind an beiden Enden durch Gleisharfen angebunden.
- Die Gleise liegen im Abstand von 1,435 m auf zusammengesetzten Bögen und Geraden. Der Inspektor zeigt Kurvenradius, Herzstücklage und Freimeldebereich.
- Rot-weiße Grenzzeichen markieren die Trennung der Fahrzeuglichträume an den Weichen.

### Industrieanschlüsse

- Sägewerk und Schotterwerk sind zwei getrennte Stumpfgleise; eine kreuzende Werksverbindung gibt es nicht.
- Hinter ihren Zufahrtsbögen besitzen beide jeweils 150 m gerades Ladegleis. Die vollständige Ladezone liegt auf der Geraden neben der Werkhalle.
- Die Straße zwischen Bahnhof und Industrie liegt östlich der Bahnhofsgleisharfe.

### Lokstation (Bw)

- Hinter der gebogenen Zufahrt führt die Handweiche W10 zum geraden Schuppengleis oder zum parallelen Kohle-Nachfüllgleis.
- Bekohlung und Wasserkran stehen vor dem Schuppen. Die letzten 60 m des Schuppengleises dienen der Reparatur; die Kohlewagen stehen zum Entladen in einer begrenzten Zone neben dem Bansen.

### Stellwerksgebäude

- Die vier Stellwerke stehen nahe ihren Gleisgruppen und passend zur Seilzugführung: Fw und Fo zehn Meter, Ai zwölf Meter und Bw etwa fünfzehn Meter südlich des Hauptgleises.
- Schematische Doppeldrahtzüge verbinden die Stellwerke mit ihren Weichen und Signalen; Umlenkrollen und Stützen sind sichtbar. Die Seilzugbündel verlaufen eng zwischen Gebäude und Gleis und unter die Gebäuderückseite statt sichtbar darüber.
- Die Stellwerke sind fest vorbereitet; freie Gebäudeplatzierung und Gleisbau sind noch keine Bauwerkzeuge.

## Karte und Ansicht

- Karte ziehen; Mausrad oder +/− zoomen. Der Fadenkreuzknopf unten rechts auf der Karte setzt die Ansicht zurück und zeigt den ganzen Kamerabereich. Herauszoomen und Verschieben enden am Rand der Anlage; die Streckenenden, an denen Züge erscheinen und verschwinden, liegen immer außerhalb des sichtbaren Bereichs. „Weiche/Signal im Detail“ vergrößert das gewählte Bauteil.
- Wer ein Fahrzeug auf der Karte oder in einer Liste anklickt, dem folgt die Kamera sanft; oben rechts auf der Karte steht dann „Folgt …“. Zoomen ist weiter möglich. Ziehen der Karte, Zurücksetzen der Ansicht, ein Sprung zu einem Stellwerk oder das Abwählen beenden das Verfolgen, ebenso der Knopf selbst; „Verfolgen“ startet es für das gewählte Fahrzeug erneut.
- Auf der Karte lassen sich Fahrzeuge, Signale, Weichen und Stellwerksgebäude anklicken; Gleise selbst sind nicht auswählbar. Beim Setzen eines Fahrziels wird weiterhin das angeklickte Gleis angefahren.
- Die Karte behält beim Öffnen und Schließen der Stellwerkleiste ihre Position und ihren Zoom; ein Stellwerksreiter springt zu seinem Stellwerk.
- Gleisnamen und weiße Gebäudeschilder verwenden normale Schrift mit fester Bildschirmgröße. Gleisnamen bleiben abschaltbar und überdecken sich auch in der Übersicht nicht.
- Beschriftungen erscheinen nur, solange **Shift** gedrückt ist: Gleisnamen, Namen von Orten, Anschlüssen und Stellwerken, Zugnummern und die Nummern aller Lokomotiven und Wagen. Gleisnamen lassen sich unter Optionen zusätzlich dauerhaft einschalten. Loslassen, ein Wechsel in ein anderes Fenster oder einen anderen Tab blendet sie wieder aus. In Eingabe- und Auswahlfeldern wirkt Shift nicht; Tastenkürzel funktionieren mit gehaltenem Shift weiter.

### Kopfzeile

Beim Spielstart öffnet das Handbuch mit dem Kapitel „Erste Schritte“; das lässt sich dort abschalten. Neben dem Logo steht der Name der Betriebsstelle (Falkenried · Rangierbahnhof). Die Hauptnavigation beginnt mit den hervorgehobenen Arbeitsbereichen **Fahrplan** und **Aufträge**, die als große Dialoge über der Karte öffnen (Kopfzeile bleibt bedienbar), danach folgen **Stellwerke**, **Betriebe**, **Kasse** mit dem aktuellen Kassenbestand und **Fahrzeuge**. Rechts stehen Uhr und Tempo, Protokoll, der **Katalog** (Bücherreihe), das **Handbuch** (Buchsymbol) und ganz rechts die **Optionen** (Reglersymbol); sie öffnen als Dialog. Ein Klick auf ein Element der Karte zeigt es rechts im Inspektor. Ohne Auswahl ist die rechte Seitenleiste ausgeblendet und die Karte nutzt die ganze Breite; ein Klick auf eine freie Kartenstelle hebt die Auswahl auf. **Fahrzeuge** öffnet die Seitenleiste mit dem Fahrzeugpark auch ohne Auswahl.

### Optionen

**Optionen** (Reglersymbol ganz rechts) öffnet einen Dialog mit:

- **Spielstand speichern / laden** (lokal im Browser),
- dem Stellwerksmodus Manuell/Automatisch,
- **Zielmarker der ausgewählten Lok**: blendet die Zielfahne auf der Karte ein oder aus,
- **Gleisbelegung**: zeigt die von Fahrzeugen belegten Gleisabschnitte,
- Fahrstraßen bei Hover: Eine Fahrstraße wird ausschließlich beim Überfahren ihres Schalters markiert,
- Signale/Weichen bei Hover: Signal, Weichenlaterne und Seilzug werden ausschließlich beim Hover über einen Hebel des ausgewählten Stellwerks hervorgehoben,
- Gleisnamen,
- Blockabschnitte: Die Blöcke (begrenzt durch Hauptsignale und Grenzzeichen der Weichen) werden farbig gezeigt (grün frei, gelb reserviert, rot besetzt); Signalstandorte sind mit einem Querstrich über das Gleis markiert,
- **Auswahlrahmen anzeigen**: schaltet die Rahmen an ausgewählten Stellwerken, Lokomotiven und Wagen ein oder aus. Auswahl, Hebel-Hervorhebungen, Fahrstraßen und Kamera bleiben davon unabhängig. Die Option wirkt auch bei pausierter Simulation,
- **Tastatur**: alle Tastenkürzel nach Zusammenhang, jeweils änderbar und auf den Standard zurücksetzbar.

Die Anzeigeschalter verändern keine Verriegelung und keine Sicherungsressourcen.

## Stellwerke und Signale

Ausführliche Abläufe zur Hebelbank, zu Fahrstraßen und Signalfreigaben stehen in der [Stellwerksanleitung](STELLWERK.md). Hier die Übersicht.

### Örtliche Stellwerke

**Stellwerke** öffnen oder ein Gebäude anklicken. Die Reiter Fw/Fo/Ai/Bw wechseln die örtliche Hebelbank. Fw, Fo, Ai und Bw folgen demselben Konfigurationsmodell.

- **Fw** bedient den Westkopf.
- **Fo** bedient den Ostkopf, das Einfahrsignal F vor W04 und die Bahnhofsgleise.
- **Ai** bedient die Industrieanschlüsse: N, W05/W06, die Industrie-Sperrsignale SpS/SpM und SpI sowie die Fahrstraßen nach Sägewerk, Schotterwerk oder Osten. Das Vorsignal Vn gehört zu Ai.
- **Bw** bedient die Lokstation sowie Signal B (Ausfahrt West); das Vorsignal Vv gehört zu Bw.

### Stellwerksleiste

- Die Stellwerksbedienung liegt als horizontale Leiste unter der Karte: Weichenhebel und Signalhebel nebeneinander, rechts davon kompakte Fahrstraßenschalter wie **N – Gl1**. Bei schmalen Fenstern lässt sich die Leiste horizontal scrollen; weitere Schalter sind seitlich erreichbar.
- Die blauen Weichenhebel zeigen ihre Lage, Sperrgrund und zugehörige Weichenlaterne. Die Hebel benötigen keine zusätzlichen Gruppenüberschriften oder Frei-Anzeigen.
- Rote Signalhebel fordern Freigabe an oder halten ein Signal gesperrt. Erst eine festgelegte Fahrstraße erzeugt Fahrt.
- Alle möglichen Fahrstraßentasten bleiben dauerhaft in zwei Reihen sichtbar. Nicht eingestellte Wege zeigen **WEICHEN**; der Tooltip nennt die benötigten Stellungen. Nur der eingestellte Weg lässt sich sperren. Erneutes Klicken löst eine noch nicht übernommene Vorbereitung auf.
- Die Kopfzeile der Stellwerkleiste zeigt Freimeldelampen für die Blöcke des Stellwerks; der Tooltip nennt den belegenden Verband oder die reservierende Fahrstraße.
- Hover oder Tastaturfokus auf einem Hebel hebt den Seilweg und die zugehörige Weichenlaterne beziehungsweise das Signal hervor, bei gesperrten Hebeln per Hover. Hover-Markierungen erscheinen nur im ausgewählten Stellwerk.

### Weichen stellen

- Für Übergabe I W01 auf Gleisharfe und W02 auf Gleis 2 stellen. Für Übergabe II W02 auf Fortsetzung und W08 auf Gleis 3 stellen; für Übergabe III W08 auf Gleis 4. Östlich entsprechend W04/W03/W09 bedienen.
- Zur Lokstation von der Westzufahrt W07 auf Lokschuppen stellen.
- Weichenlaternen zeigen den geraden bzw. abzweigenden Strang. + bedeutet gerader Strang, − Abzweig; Links-/Rechtsweichen werden passend gespiegelt.

### Stellwerksbedienung: Manuell oder Automatisch

Oben neben dem Betriebsnamen sowie im Popup **Ansicht & Stellwerk** steht **Stellwerk: Manuell / Automatisch**. Zum Wechsel müssen alle Fahrstraßen aufgelöst sein.

- **Manuell** (Standard): Weichen und Signalhebel selbst bedienen. Es gilt **Fahrziel wählen → Weichen stellen → erkannten Fahrweg sperren → Signal freigeben**. Signalhebel ohne zugehörige Fahrstraße sind gesperrt. Laufende Fahraufträge warten bei Halt oder fehlendem Fahrweg und fahren nach Freigabe selbstständig weiter. Vorbereitete Fahrstraßen sind weiterhin unabhängig von Fahrzeugaufträgen möglich.
- **Automatisch:** Benötigte Weichen werden vor jeder Buchung unter Sperrprüfung gestellt; bei Fehlern werden Stelländerungen zurückgenommen. Haltanforderungen, Belegungen und fremde Fahrstraßen gelten unverändert. T3, G8.1 und T11 starten und beenden ihre Fahrtabschnitte selbstständig.

### Fahrstraße ohne Auftrag vorbereiten

- Die Simulation erkennt den Fahrweg aus den aktuellen Weichenlagen und zeigt die möglichen Verbindungen direkt als **Signal → Gleis** an. Es gibt keine Auswahlfelder für Startsignal, Zielgleis oder Haltepunkt.
- Beim Sperren wird die Weichenlage erneut geprüft und der wirkliche Weg verriegelt; dabei wird keine Weiche umgestellt. Das Startsignal bleibt zunächst auf Halt; danach den zugehörigen Signalhebel freigeben. Dafür wird weder ein Lokauftrag noch ein anwesendes Fahrzeug benötigt.
- Die Vorbereitung reserviert den echten Fahrweg und verriegelt seine Weichen. Belegungen und widersprüchliche Fahrstraßen verhindern die Festlegung. Signalhebel bleiben während der Vorbereitung bedienbar und sind während der autorisierten Durchfahrt gesperrt. Ohne Fahrt bewegt sich kein Fahrzeug.
- Ein späterer Auftrag mit passender Betriebsart und gerichtetem Fahrweg übernimmt die Vorbereitung atomar; der tatsächliche Haltepunkt darf abweichen und wird erneut vollständig auf Konflikte geprüft. Andere Fahrten bleiben gesperrt.
- Vorbereitungen können ausdrücklich aufgelöst werden und bleiben beim Speichern erhalten.
- Je Fahrweg gibt es einen Schalter, beschriftet mit Haupt- und Gleissperrsignal, z. B. **A/SpW – Gl2** oder bei den Übergabegleisen **Sp2o/P – SpI**. Nur reine Rangierziele (Lokstation, Anschlüsse, Ra 10) haben eigene Schalter. Hebel und Schalter sind von West nach Ost geordnet.
- Nach dem Sperren zuerst das Gleissperrsignal ziehen: Das allein erlaubt eine **Rangierfahrt**, auch bis an Wagen heran; das Hauptsignal bleibt Hp 0. Für eine **Zugfahrt** danach zusätzlich das Hauptsignal ziehen. Vorher zeigt sein Hebel **VERSCHL.**; umgekehrt bleibt das Gleissperrsignal verschlossen, solange das Hauptsignal Fahrt zeigt. Vorsignale folgen ihrem Hauptsignal automatisch.

### Signale

- Anzeige im Signalinspektor (Fahnensymbol): Signal 7 / Hp 0, 8a / Hp 1, 8b / Hp 2 sowie Gleissperrsignale 14/14a. Die historischen Bedeutungen werden vereinfacht; die Hp-Bezeichnungen dienen der Orientierung.
- **Ausfahrsignale:** Gleis 1 besitzt eigene Ausfahrsignale nach Osten (**P1**) und Westen (**Q1**), jeweils vor der Hauptgleisweiche. Die Übergabegruppe benutzt das **Gruppenausfahrsignal P** nach Osten auf dem gemeinsamen östlichen Harfengleis vor W04 und **Q** nach Westen auf dem westlichen Harfengleis vor W01. Die Signale stehen außerhalb des jeweiligen geometrischen Weichenbereichs. Hauptgleisfahrten geben ausschließlich ihre eigenen Ausfahrsignale frei. Örtliche, gerichtete Gleissperrsignale sichern die einzelnen Gleise.
- **Einfahrt Ost:** N besitzt einen Flügel und zeigt Hp 0 / Hp 1. Die Vorbereitung **N – F** sichert nur den Weg über W06 und W05 bis zehn Meter vor F; N-Vorbereitungen enden vor F. W04 und die Gleisharfe bleiben bei Fo unabhängig bedienbar. Das zweiflügelige F steht vor W04 und gibt die innere Einfahrt mit Hp 1 / Hp 2 frei. Die Lok hält bei fehlender Fo-Freigabe vor F und behält ihr Ziel. Ai kann den Zulauf freigeben, bevor die Bahnhofsweichen gestellt sind.
- **Signalstellen A/SpW, F/SpO, B/SpDw, P1/Sp1o, Q1/Sp1w:** Das Gleissperrsignal steht fünf Meter vor seinem Hauptsignal. Zugfahrten erhalten ihre Freigabe über das Hauptsignal, das sich erst nach dem Gleissperrsignal ziehen lässt. Für Rangierfahrten ist allein das Gleissperrsignal maßgebend, während das Hauptsignal Hp 0 zeigt. An den Gruppenausfahrsignalen P und Q muss das Gleissperrsignal des abfahrenden Gleises (Sp2o–Sp4o bzw. Sp2w–Sp4w) vor dem Gruppensignal gezogen sein.
- **Vorsignale:** Vn steht 250 m vor N und folgt dessen Fahrtbild automatisch: aufrechte gelbe Scheibe bei Halt erwarten, waagerecht weggeklappte Scheibe bei Fahrt erwarten. Vv kündigt V entsprechend an und steht im kompakten Westzulauf 200 m vor V. Beide zweibegriffigen Formvorsignale besitzen keinen Hebel, keine eigene Fahrstraße und lösen keinen Signalhalt aus.
- **Industrie-Sperrsignale:** SpS und SpM stehen jeweils drei Meter außerhalb des Weichenfreihaltebereichs von W05 beziehungsweise W06. Das Gleissperrsignal **SpI** steht auf der östlichen Zufahrt vor dem Weichenbereich W05, Fahrtrichtung Industrie. Rangierfahrten warten davor und fahren nach gesperrtem Fahrweg und Signalfreigabe mit gespeichertem Ziel weiter; Hauptsignale bleiben dabei Hp 0. Unabhängige Gleissperrsignale wie SpI gelten auch für Zugfahrten innerhalb ihrer gesicherten Zugfahrstraße.

## Fahren mit der T3

### Betriebsarten

- **Rangierfahrt** gibt die zugehörigen Gleissperrsignale frei; Hauptsignale bleiben Hp 0. Rangieren ist auf 18 km/h begrenzt.
- **Zugfahrt** benötigt Hauptsignalfreigaben und einen vollständig freien Fahrweg; zusätzlich gelten die Gleissperrsignale. Zugfahrten sind im vorbereiteten Netz auf höchstens 28,8 km/h begrenzt.
- Die Betriebsart lässt sich nur ohne Festlegung und Lokdienst ändern.
- Loklaternen zeigen bei Zugfahrt zwei Lichter am fahrtrichtungsseitigen Lokende, beim Rangieren je ein Licht an beiden Lokenden auf der rechten Seite der Fahrtrichtung. Die Laternen bleiben bei Halt eingeschaltet.

### Fahrziel und laufender Fahrauftrag

- Lok auswählen, **Fahrziel setzen**, dann auf ein erreichbares Gleis klicken. Die Lok fährt auf freiem, gesichertem Weg selbstständig los. Festlegen und Starten sind für diesen Fahrauftrag nicht zusätzlich erforderlich.
- Das gewählte Ziel bleibt bis zur Zielankunft, zum Kuppelhalt oder zum Abbruch bestehen. Fehlgeschlagene Buchungen behalten das Ziel; Vorbereitungen werden erst bei erfolgreicher vollständiger Reservierung übernommen.
- Bei einem Halt zeigenden zuständigen Signal oder falsch gestellten manuellen Weichen fährt die Lok höchstens bis fünf Meter vor das nächste zuständige Signal und wartet dort. Bei Rangierfahrten gelten Gleissperrsignale, bei Zugfahrten zusätzlich Hauptsignale. Das ursprüngliche Ziel bleibt erhalten. Nach Signalfreigabe übernimmt die Lok eine passende Vorbereitung und fährt in beiden Stellwerksmodi nach erneuter vollständiger Fahrwegprüfung automatisch weiter. Am nächsten noch nicht gesicherten Signal wird erneut gehalten.
- Am Ziel oder Kuppelhalt wird die Fahrzeugfahrstraße automatisch aufgelöst. Belegte Weichen bleiben durch die tatsächlichen Fahrzeuge geschützt. Im manuellen Stellwerk bleibt eine übernommene, befahrene Stellwerksfahrstraße mit ihren Sperren bestehen, bis der Spieler sie auflöst.
- Der Fahrzeuginspektor nennt im Feld **Fahrtziel** das aktuelle Ziel der ausgewählten Lok: Zielgleis und Halt- bzw. Rangierhalttafel oder Prellbock (sonst die Position in Metern), bei einer Fahrt an abgestellte Fahrzeuge das **Kuppelziel**. Ohne Auftrag steht dort „Kein Fahrtziel“. Wartet die Lok vor einem Signal, bleibt das eigentliche Fahrtziel stehen; das Signal erscheint darunter nur als Zwischenhalt. Solange die Lok ausgewählt ist, markiert ein Ring mit Fähnchen die Zielposition auf der Karte; bei anderer Auswahl verschwindet die Markierung.
- Liegt das Ziel nur entgegen der aktuellen Fahrtrichtung erreichbar (z. B. hinter der Lok auf demselben Gleis), wechselt die Lok selbst die Fahrtrichtung. Fahrzeuge, Reihenfolge und Kupplungen bleiben unverändert; aus Schieben wird Ziehen und umgekehrt. Fährt die Lok gerade, hält sie zuerst mit Betriebsbremsung an, wechselt dann die Richtung und fährt zum neuen Ziel. Ziele in Fahrtrichtung werden ohne Richtungswechsel angefahren. Ist das Ziel auch rückwärts unzulässig (z. B. Lokstation bei Zugfahrt), bleibt die Lok unverändert stehen.
- **Anhalten** bricht den Auftrag mit Betriebsbremsung ab und behält die Festlegung während des Ausrollens bei. Bei einer wartenden Lok heißt die Aktion „Fahrauftrag abbrechen“. Nach manuellem Anhalten wird der alte Auftrag nicht wieder aufgenommen.

### Fahrphysik

Die T3 beschleunigt abhängig von der Verbandsmasse (Leermasse plus Ladung) und bremst vorausschauend. Beschleunigen und Bremsen verwenden während des ganzen Fahrauftrags dieselbe Fahrphysik.

Geschwindigkeiten:

- **Zugfahrten** fahren auf der Strecke mit der Höchstgeschwindigkeit des langsamsten Fahrzeugs (z. B. G 8.1 55 km/h, T 11 80 km/h). Im Bahnhof gilt auf dem Hauptgleis (Zufahrten, Gl 1) 60 km/h, auf Harfe und Übergabegleisen 40 km/h.
- **Rangierfahrten** fahren höchstens 25 km/h, in der Lokstation 7 km/h.
- **Hp 2** (Fahrt in den Abzweig): Über abzweigend befahrene Weichen höchstens 40 km/h, bis der letzte Wagen den Weichenbereich verlassen hat.
- Vor einer niedrigeren Geschwindigkeit bremst der Zug rechtzeitig ab; eine Grenze gilt, bis der ganze Zug den Abschnitt verlassen hat.
- Vor Halt zeigenden Signalen halten Züge und Rangierfahrten **10 m** davor.

## Kuppeln und Teilen

- Zum Kuppeln ein Ziel hinter der abgestellten Wagengruppe wählen. Die Lok hält Puffer an Puffer davor.
- Am Kuppelhalt **Ankuppeln**, dann bei Bedarf **Richtung wechseln**.
- In der Verbandliste **Hier trennen** wählen, um Wagen abzustellen.
- Direkt in der Karte: Bei gewähltem, stehendem Verband und etwas Zoom erscheinen an seinen Kupplungen runde Marken. Rot trennt an genau dieser Stelle, grün kuppelt mit dem berührenden Verband, auch an der Rückseite der Lok, ohne ihre Fahrtrichtung zu ändern. Es gelten dieselben Regeln wie bei den Knöpfen: nur im Stillstand, nur Puffer an Puffer, nicht während Ladearbeiten, Versorgung oder automatischer Dienste.

## Rangieraufträge

Eigene Loks können eine Kette von Rangierschritten selbstständig abarbeiten. Im Lokinspektor **Rangierauftrag** öffnen und Schritte hinzufügen:

- **Wagen ankuppeln**: eine abgestellte Wagengruppe wählen. Die Lok fährt als Rangierfahrt Puffer an Puffer heran und kuppelt, auch an ihrer Rückseite.
- **Fahren zu**: Gleis 1–4, Ladezone Sägewerk oder Schotterwerk, Entladezone am Bw-Bansen, Lokschuppen oder Westliche Zufahrt. Liegt das Ziel hinter der Lok, wechselt sie selbst die Richtung.
- **Wagen abstellen**: die gewählten Wagen abkuppeln. Zur Auswahl stehen nur Wagen, die zu diesem Zeitpunkt an der Lok hängen: angekuppelte Wagen als Abschnitt vom Verbandsende her und im Plan angekuppelte Gruppen, die noch nicht wieder abgestellt sind. Abgekuppelt wird immer am Verbandsende, also vor einer schiebenden oder hinter einer ziehenden Lok.

Schneller geht es mit **Auf der Karte wählen**: Solange der Knopf aktiv ist, fügt jeder Klick einen Schritt an. Ein abgestellter Wagen wird zu „Ankuppeln“ seiner ganzen Gruppe, ein Wagen, der schon an der Lok hängt, zu „Abstellen“ ab diesem Wagen bis zum Verbandsende, eine im Plan angekuppelte Gruppe beim zweiten Klick zu „Abstellen“ dieser Gruppe, und ein Klick aufs Gleis zu „Fahren zu“ genau diesem Punkt. Esc oder der Knopf beenden die Kartenwahl. Die Pfeile sortieren die Schritte, ✕ entfernt einen. **Auftrag übernehmen** speichert die Kette, **Auftrag starten** beginnt sie. Die Liste zeigt erledigte Schritte durchgestrichen und beim aktuellen Schritt den Zustand oder Wartegrund. Hält ein Signal oder ist der Weg belegt, bleibt der Schritt vorgemerkt und geht nach der Freigabe weiter. **Anhalten** bremst regulär und gibt Fahrwege wie beim normalen Anhalten frei; **Fortsetzen** beginnt den unterbrochenen Schritt neu. **Abbrechen** beendet die Kette. Alle Schritte nutzen dieselben Befehle und Sperren wie die Bedienung von Hand, und der Fortschritt wird mitgespeichert. Wer schiebt oder zieht, plant der Spieler: Die Kette setzt die Lok nicht von selbst um.

## Lokdienst: Reparatur und Versorgung

- **Lokdienst · Reparatur und Versorgung** im Lokinspektor öffnen. „Lokstation zeigen“ vergrößert den Schuppen.
- Von der Westzufahrt Richtung wechseln und W07 auf Lokschuppen stellen; „Fahrziel Lokschuppen“ merkt den Versorgungsstand vor.
- Reparatur (120 s) gibt es für eine einzelne stehende Lok in den letzten 60 m des Schuppengleises. Die Handweiche W10 vor Ort auf Schuppen oder Kohle-Nachfüllgleis stellen; sie wird auch im automatischen Stellwerksmodus nicht fernbedient.
- Zum Bekohlen die einzelne Lok auswählen und den Kohlekran anklicken oder „Fahrziel Bekohlung“ wählen. Nach Ankunft „Bekohlen“ starten. Der Kran übergibt bis zu 250 kg pro 30-s-Hunt-Zyklus; bei knappem Vorrat gibt es nur die verfügbare Menge. Der 20-t-Bansen startet mit 8 t. Die Betriebsübersicht zeigt Bestand und Lieferaufträge. Kohlewagen auf dem Nachfüllgleis vollständig neben dem Bansen aufstellen und „Ladearbeiten starten“; Wagenladung und Bansenvorrat werden mengengetreu übertragen.
- Wasserkran vor dem Bw-Schuppen: Eine einzelne Lok auswählen und den Kran anklicken. Die Anfahrt richtet die Wasserluke am Auslauf aus; danach „Wasser fassen“ starten. T3, T11 und G8.1 haben vorläufige Füllanker. Der Bahnsteigkran wurde entfernt.
- **Wartung**: Eigene Loks brauchen nach 4 Stunden Fahrt, 80 km oder bei weniger als 70 % Zustand eine Wartung. Der Lokdienst zeigt, wie lange es noch dauert. Ist sie fällig, verschleißt die Lok dreimal so schnell, und „Reparieren“ wird zu „Wartung und Reparatur · 10 min“; das kostet zusätzlich 0,5 % des Kaufpreises und setzt die Zähler zurück.
- **Werkstattplätze**: Der Lokschuppen hat zwei Werkstattplätze. Startet eine dritte Lok am Stand ihren Dienst, wartet sie mit Platznummer und beginnt automatisch, sobald ein Platz frei wird und sie an der Reihe ist. Wer den Stand verlässt, verliert seinen Platz. Während des Dienstes lässt sich die Lok weder bewegen noch an- oder abkuppeln.
- Pause hält die Dienste an.

## Wagenaufträge und Ladearbeiten

### Warenwirtschaft

Die Betriebe arbeiten selbstständig. Das **Sägewerk** sägt von 06 bis 18 Uhr aus 2 t Rundholz je Stunde 1,5 t Schnittholz und verbraucht etwas Stückgut. Das **Schotterwerk** bricht von 06 bis 22 Uhr in zwei Schichten 8 t Schotter je Stunde. **Lindenau** liefert Rundholz und Stückgut und braucht Schotter, **Westhafen** nimmt Schnittholz und Schotter ab. Lindenau und Westhafen werden nur rechnerisch simuliert; ihre Wagen kommen und gehen mit der G8.1-Übergabe.

Fällt ein Lager unter seinen Mindestbestand oder füllt sich ein Ausgangslager, meldet der Betrieb einen Bedarf. Daraus entsteht ein **Transportauftrag**: Die Ware an der Quelle und der Platz am Ziel werden reserviert. Freie leere Wagen im Bahnhof bekommen automatisch einen Wagenauftrag. Wagen für Transporte aus Lindenau bringt die nächste Übergabe beladen mit.

Der Kopfzeilenpunkt **Aufträge** öffnet einen Dialog mit den Reitern **Transporte** und **Wagen**. **Transporte** zeigt jeden Transport mit Menge, Quelle und Ziel, Status, zugeordneten Wagen, verladener und gelieferter Menge, dem Grund (etwa „Sägewerk braucht Rundholz“) und dem, was gerade fehlt (z. B. „Es fehlen 1 leere Wagen“). **Auftrag abbrechen** gibt noch nicht beladene Wagen und die Reservierung frei; bereits verladene Ware wird noch zugestellt, der Auftrag steht danach unter „Abgeschlossen und abgebrochen“. Unter **Wagen** startest du Ladearbeiten; **Auswählen** daneben wählt den Verband und springt auf der Karte hin. Der Kopfzeilenpunkt **Betriebe** und ein Klick auf eine Werkhalle oder die Richtungsschilder Lindenau/Westhafen öffnen die Betriebsübersicht mit Reitern für alle vier Standorte und den Betriebsinspektor mit Lagerfüllständen, Rezepten, Produktionszustand (aktiv, außerhalb der Arbeitszeit, Rohstoffmangel, Ausgangslager voll, unterbrochen), Arbeits- und Verladezeiten sowie Bedarfen und erwarteten Lieferungen.

### Ladearbeiten

| Wagen     | Waren (Höchstmenge, volle Ladezeit)            |
| --------- | ---------------------------------------------- |
| offen Om  | Schotter 15 t (90 s), Rundholz 12 t (120 s)    |
| gedeckt G | Schnittholz 12 t (120 s), Stückgut 10 t (75 s) |

Kleinere Mengen laden entsprechend kürzer. Zu Beginn gehört jeder Wagen zu einem Transport: Drei offene Wagen holen 45 t Schotter für Lindenau, drei gedeckte Wagen bringen je 8 t Stückgut zum Sägewerk. Das Rundholz für das Sägewerk kommt mit der ersten Übergabe.

Ablauf:

1. Die Wagen vollständig in der goldenen Ladezone am richtigen Anschluss abstellen (letzte 120 m, mindestens 2 m vor Gleisende frei).
2. Am Ziel anhalten und **Ladearbeiten starten** im Fahrzeuginspektor oder unter **Aufträge → Wagen** wählen. Die T3 darf angekuppelt bleiben. Geeignete Wagen eines Verbands werden parallel bedient.
3. Die Ware wandert dabei zwischen Lager und Wagen. Verladen wird nur in den Verladezeiten (Sägewerk 06–20 Uhr, Schotterwerk 06–22 Uhr); außerhalb wartet der Wagen in der Ladezone bis zum Morgen. Während der Arbeiten sind Bewegung, Kuppeln und Teilen gesperrt. Pause hält die Arbeiten an; 8× beschleunigt sie.
4. Beladene Wagen zeigen **Abholbereit** und als Ziel z. B. **Lindenau · Übergabe**. Entladene Wagen sind leer und frei für den nächsten Auftrag.

Die Ladung zählt zusätzlich zur Leermasse in der Beschleunigungsrechnung. Für die Abholung dürfen nur abholbereite oder leere Wagen ohne offenen Auftrag gemeldet werden. Bei der Abfahrt wird die Ware ins Lager des Ziels gebucht. Eine Vergütung gibt es noch nicht.

## G8.1-Übergabezug

### Zustellung

1. Oben **Fahrplan → Übergabezug G 8.1 anfordern** wählen. G8.1 und sechs Wagen entstehen am äußeren Streckenrand bei Lindenau; Wagen für Transporte aus Lindenau kommen beladen, die übrigen leer.
2. Der Streckendienst fährt selbstständig bis fünf Meter vor das erste Einfahrsignal N und hält dort. Die freie Anfahrt endet vor dem Signal und benötigt keine Einfahrterlaubnis.
3. Erst die gesicherte Einfahrstraße erlaubt die Weiterfahrt als Zugfahrt nach Übergabe III. Dort kuppelt die G8.1 die Wagen ab und fährt als Rangierfahrt (Sp4w) über den Westkopf bis vor das Gleissperrsignal SpDw.
4. Danach setzt die G8.1 als Rangierfahrt (SpW) über Gleis 1 bis an die Halttafel vor P1 um und fährt erst von dort als Zugfahrt über P1 auf die östliche Strecke aus. Im manuellen Stellwerk sperrst du dafür nacheinander **Sp4w/Q – SpDw**, **A/SpW – Gl1** (nur SpW ziehen) und **P1/Sp1o – SpI** (erst Sp1o, dann P1). Die T3 sollte dazu die Westzufahrt räumen, z. B. in die Lokstation fahren und ihre Fahrstraße auflösen.

Zwischen Zustellung und Abholung wartet die G8.1 außerhalb des sichtbaren Netzes und versperrt die Personenstrecke nicht. **G 8.1 anzeigen** vergrößert die aktuelle Lokposition; die Übergabeseite zeigt den Wartegrund.

### Abholung

1. Die T3 verteilt die gelieferten Wagen und stellt einen Abholzug aus beliebigen vorhandenen Wagen zusammen.
2. Der Wagenzug muss allein auf Übergabe I, II oder III stehen, mindestens 90 m von beiden Gleisenden entfernt. Abholzüge dürfen einschließlich Lok höchstens 200 m lang sein.
3. Fahrstraße auflösen, T3 abkuppeln und das Gleis räumen.
4. Auf der Übergabeseite **Zug … zur Abholung melden** wählen. Die Fertigmeldung erfolgt ausdrücklich durch den Spieler und prüft die abgeschlossenen Lade-/Entladeaufträge.
5. Die G8.1 fährt als Rangierfahrt heran, kuppelt, wechselt die Richtung und zieht den Zug als Zugfahrt nach Lindenau.

Abgefahrene Fahrzeuge und Aufträge bleiben im Archiv erhalten; Fahrzeugidentitäten bleiben auch auf der äußeren Strecke erhalten.

### Fahrzeugkatalog

Das Bücherreihen-Symbol **Katalog** in der Kopfzeile öffnet den Fahrzeugkatalog mit den Reitern Loks · S (Schnellzugloks), Loks · P (Personenzugloks), Loks · G (Güterzugloks), Loks · T (Tenderloks), Wagen · Güter und Wagen · Person. Er umfasst alle preußischen Lokgattungen von 1880 bis 1920 und als Zugabe die erst ab 1922 gebauten P 10 und T 20; im Betrieb einsetzen lassen sich davon T 3, T 9.3, T 11, G 7.1, G 8.1, G 10 und P 8. Je Bauart zeigt er Seitenansicht, einen kurzen Infotext, die technischen Daten sowie Kaufpreis und Unterhalt je Betriebstag. Das Suchfeld rechts neben den Reitern durchsucht alle Gruppen nach Gattungszeichen und Namen. Der Dialog hat eine feste Größe; lange Listen scrollen. Gibt es eine Bauart mit und ohne Bremserhaus, wechselst du die Variante über den Umschalter. Werte ohne Beleg sind als „Annahme“ gekennzeichnet. Bauarten ohne Kartenbild werden vorerst vereinfacht gezeichnet.

### Lokomotiven der Leistungen

Auf der Fahrplanseite wählst du für jede Leistung die Lok aus allen für die Gattung freigegebenen Bauarten: Personenzüge mit T 9.3, T 11 oder P 8, Übergaben mit T 9.3, T 11, G 7.1, G 8.1 oder G 10, Schnellzüge mit der P 8 und Durchgangsgüterzüge mit G 8.1 oder G 10. Die Auswahl gilt beim Einrichten der Leistung; danach lässt sie sich zwischen zwei Fahrten wechseln, solange der Zug außerhalb der Betriebsstelle wartet. Die bisherige Lok kehrt dann in ihr Heimat-Bw zurück. Bauarten unterscheiden sich in Länge, Masse, Leistung und Höchstgeschwindigkeit; Schlepptenderloks sind länger und belegen mehr Gleis. Für G 7.1, G 10, P 8 und T 9.3 gibt es noch keine Kartenbilder, sie werden vereinfacht gezeichnet.

### Zugmeldebuch und Zugfolge

Oben im Dialog **Fahrplan** steht das **Zugmeldebuch** mit den Spalten Zug, Gattung, Soll an, Ist an, Soll ab, Ist ab, Lage und Stempel. Es zeigt chronologisch die letzten Fahrten, wartende Züge und kursiv die geplanten Züge der nächsten drei Stunden mit ihren voraussichtlichen Nummern. Züge der laufenden halben Stunde sind hinterlegt. Hat ein Zug die Betriebsstelle verlassen (bei der Übergabe: angekommen und abgekuppelt), erscheint **Stempeln**. Erst dein Stempel bestätigt die Fahrt; er zeigt grün die Stempelzeit und ist später Grundlage der Abrechnung. Ungestempelte Züge tragen einen grauen Marker „offen“. Im manuellen Stellwerk kannst du einen wartenden Zug mit **Vorlassen** vor einen anderen setzen. Soll-Ankunft ist Takttermin plus Fahrzeit von der Streckengrenze, beim Personenzug Soll-Abfahrt plus Halt.

Wollen mehrere Züge gleichzeitig einfahren, gilt die Rangordnung: Personenzug vor Übergabe, bei gleichem Rang die frühere Soll-Zeit, danach die Zugnummer. Ein Zug, der mehr als zehn Minuten verspätet ist, wird hinter pünktliche Züge eingereiht. Zwei Streckendienstzüge dürfen gleichzeitig unterwegs sein. Vor jedem Fahrtabschnitt prüft die Disposition, ob danach noch beide Züge ihre Fahrt beenden können; ist das nicht sicher, wartet der Zug an seinem aktuellen Halteplatz. So folgt die Übergabe einem Personenzug auf die Strecke und bis Übergabe III, setzt aber erst zum Westkopf um, wenn ein Personenzug Richtung Westhafen Gleis 1 verlassen hat. Das Zugmeldebuch nennt für jeden wartenden Zug den Grund im Tooltip der Zeile, z. B. „P 802 hat Vorrang.“ oder „Gemeinsame Gleise mit Üb 44002 (Westliche Zufahrt, Gleis 1 · Durchfahrt).“

Im manuellen Stellwerk bist du Fahrdienstleiter: Mit **Vorlassen** im Zugmeldebuch ziehst du einen wartenden Zug an die Spitze der Zugfolge. Die Vormerkung gilt, bis der Zug eingefahren ist. Signale und Fahrstraßen stellst du weiterhin selbst; die Zugfolge umgeht keine Sperre.

Personenzüge halten ein festes Taktraster. Fällt eine Fahrplanlage durch Verspätung aus, wird sie übersprungen und nicht nachgeholt.

### Zugnummern

Jede Fahrt eines Streckendienstes ist ein eigener Zug mit Gattung und Nummer, angezeigt auf der Karte über der Lok, im Fahrzeuginspektor, auf der Fahrplanseite und im Betriebsprotokoll. Wie bei der Reichsbahn tragen Züge Richtung Westen (Westhafen) gerade und Züge Richtung Osten (Lindenau) ungerade Nummern; jeder Zug und sein Gegenzug bilden ein Paar, die Zählung beginnt um Mitternacht neu. Die Übergabe kommt als Üb 44002 aus Lindenau und fährt mit dem Abholzug als Üb 44003 zurück; dazwischen ist die Lok ohne Zugnummer im Rangierdienst. Personenzüge fahren als P 802 nach Westhafen und P 803 nach Lindenau.

### Regeln für den automatischen Streckendienst

- Der automatische Lokführer verwendet dieselbe Fahrphysik und Sicherung wie Spielerfahrten. Signal-Haltanforderungen, Belegungen und Spielerfahrstraßen werden respektiert. Seine Stellwerksbedienung folgt dem gewählten manuellen oder automatischen Modus.
- Die G8.1 und der gemeldete Abholzug können währenddessen nicht vom Spieler umgesteuert oder geteilt werden.
- G8.1 mit Übergabewagen und T11 mit Personenwagen fahren ihre Ein- und Ausfahrten als Zugfahrten, einschließlich der Reservierung des gesamten Verbands. Umsetzen und Heranfahren zum Kuppeln bleiben Rangierfahrten. Ein abgewiesener Betriebsartwechsel beendet den Dispositionsversuch, bevor eine Fahrt in der falschen Betriebsart gestartet werden kann.
- Übergaben fahren nur auf Anforderung. Nach der Abfahrt des Abholzugs lässt sich mit **Nächste Übergabe anfordern** frühestens nach 120 Betriebssekunden Wendezeit der nächste Umlauf bestellen.

## Personenverkehr mit der T11

- Ein neues Spiel startet mit festem Fahrplan; die T3 steht dafür anfangs im Lokschuppen, damit die Durchfahrt frei ist: Der Personenzug (T11 mit drei preußisch gestalteten Abteilwagen, ein grüner Wagen II, ein brauner III und ein grauer IV) fährt alle 30 Betriebsminuten, erstmals 08:15 Uhr. Unter **Fahrplan → Personen** wählst du die Lok und bestätigst mit **Lok übernehmen**.
- Hinter den Abteilwagen läuft ein Bahnpostwagen der Reichspost. Im Halt wird Post aus- und eingeladen; das Protokoll nennt die Mengen.
- Sie hält 2 Betriebsminuten am Bahnsteig (Fahrgastwechsel und Postaustausch) und fährt abwechselnd nach Westhafen (gerade Zugnummer, z. B. P 802) und Lindenau (ungerade, z. B. P 803).
- Takt und Lok lassen sich nur im Entwicklungsbuild oder beim Start mit `?fahrplan=aus` frei einstellen; dort kannst du Dienste auch einzeln einsetzen. Takte und Pausen verwenden Betriebszeit. Aussetzen beendet die laufende Fahrt; verspätete Fahrten werden nicht gesammelt nachgeholt.
- Güter- und Personenzüge warten außerhalb aufeinander. Die T3 kann weiterhin räumlich getrennt rangieren.

## Durchgangsverkehr und Überholungen

- Schnellzug (D, standardmäßig P 8 mit fünf Wagen, alle zwei Stunden ab 09:15 Uhr) und Durchgangsgüterzug (Dg, standardmäßig G 10 mit neun Wagen, alle zwei Stunden ab 08:45 Uhr) fahren nach festem Fahrplan. Beide fahren abwechselnd nach Westhafen (gerade Nummer, D 102, Dg 6702) und Lindenau (ungerade).
- Beide halten in Falkenried nicht. Stehen Einfahr-, Ausfahr- und Blocksignale rechtzeitig auf Fahrt, fahren sie ohne Bremsen durch; das Vorsignal zeigt dann Fahrt erwarten.
- Naht ein Schnellzug, fährt der Güterzug in ein freies Gleis der Gleisharfe (zuerst Gleis 2, dann 3 und 4), hält vor dem Gleissperrsignal und wartet, bis der Schnellzug durch ist. Danach fährt er über die Gruppenausfahrt weiter. Die Wartezeit steht im Zugmeldebuch als Verspätung.
- Sind alle Harfengleise belegt, etwa durch abgestellte Wagen, fährt der Güterzug über Gleis 1 und der Schnellzug folgt ihm im Blockabstand. Halte also ein Harfengleis frei, wenn du Überholungen willst.
- **Militärsonderzüge** (Msdz) fahren nicht im Takt, sondern im Mittel alle zwei Stunden mit wechselnden Lücken. 15 Betriebsminuten vorher meldet das Protokoll Zugnummer und Durchfahrzeit, und der Zug steht im Zugmeldebuch. Er hat Vorrang vor Güterzügen und überholt den Dg wie ein Schnellzug.
- Im manuellen Stellwerk stellst du die Fahrstraßen selbst; der Zug wartet sonst vor dem Signal.
- **Nachbarbahnhöfe**: Westhafen hat 3, Lindenau 2 Gleise. Ein ausfahrender Zug wird angeboten und nur angenommen, wenn dort ein Gleis frei ist; jeder angekommene Zug belegt es 8 bzw. 10 Betriebsminuten. Ist alles belegt, wartet der Zug am Ausfahrsignal. Die Belegung zeigt der Tooltip des Streckenblockfelds.
- **Schlepptenderloks** (P 8, G 8.1, G 10, G 7.1) fahren mit dem Tender voran höchstens 45 km/h. Falkenried hat keine Drehscheibe; eine Übergabe mit Schlepptenderlok fährt nach dem Umsetzen langsamer aus.

## Kassenbuch

**Kasse** in der Kopfzeile zeigt den Kassenbestand (Start 25.000 M) und öffnet das Kassenbuch mit vier Reitern:

- **Kassenbuch**: alle Buchungen, neueste oben, mit Zeit, Art, Text, Einnahme oder Ausgabe und dem Bestand danach.
- **Übersicht**: Kassenbestand, ein Säulendiagramm mit Einnahmen und Ausgaben, umschaltbar zwischen den letzten 24 Betriebsstunden und den letzten 14 Betriebstagen (Maus über eine Säule zeigt Beträge und Saldo), Summen je Art und der laufende Unterhalt der eigenen Fahrzeuge je Tag.
- **Fahrzeugkosten**: Kaufpreis und Unterhalt je eigenem Fahrzeug. Fahrzeuge der Staatsbahn und der Streckendienste kosten dich nichts.
- **Beschaffung**: Kauf der sieben einsetzbaren Lokbauarten und der Güterwagen, die im Spiel Waren laden. Der Preis wird sofort gebucht; das Fahrzeug kommt mit der nächsten Übergabe aus Lindenau auf Gleis 4 und bleibt nach dem Abkuppeln der Übergabelok bei den Wagen stehen. Ein Übergabezug ist höchstens 130 m lang; was nicht mehr passt, folgt mit der nächsten Übergabe. Bis dahin steht es unter „Bestellt“.
- **Kohle**: Bansenbestand, unterwegs befindliche und bestellte Kohle sowie die beiden Beschaffungswege.

Wann gebucht wird:

- **Fracht**: wenn ein Wagen an einem Betrieb vollständig entladen ist oder seine Ladung mit der Übergabe den Nachbarbahnhof erreicht, nach Tonnen und Ware (Stückgut 14 M, Schnittholz 9 M, Rundholz 6 M, Schotter 4 M je t). Kohle für das eigene Bw bringt keine Fracht.
- **Zugleistung**: beim Stempeln im Zugmeldebuch (Personenzug 18 M, Übergabe 30 M, Schnellzug 25 M, Durchgangsgüterzug 22 M, Sonderzug 20 M). Mehr als zehn Minuten Verspätung halbieren den Betrag.
- **Wasser** (1,20 M je m³) und **Reparatur** (je fehlendem Prozent Zustand 0,2 % des Kaufpreises) beim Start des Lokdienstes einer eigenen Lok.
- **Unterhalt** der eigenen Fahrzeuge zu jeder vollen Stunde, anteilig nach Betriebszeit. In der Pause entstehen keine Kosten.
- **Kohle**: Direktlieferung frei Bw für 42 M je t in 2, 5 oder 10 t, sofort bezahlt und nach zwei Stunden im Bansen; nur möglich, wenn im Bansen genug Platz ist (auch für schon unterwegs befindliche Kohle) und die Kasse reicht. Eigenbeschaffung ab Zeche Lindenau für 24 M je t, bezahlt beim Beladen der Wagen; die Wagen fährst du selbst zur Bekohlung.

Der Kassenbestand darf durch laufende Kosten negativ werden, Bestellungen und Käufe brauchen aber Deckung. Mit dem Startkapital reicht es für Wagen; für eine weitere Lok (ab 32.000 M für die T 3) muss erst Geld verdient werden.

## Zeit, Protokoll und Spielstände

- Pause, Betriebszeit und 1×/2×/4×/8× stehen oben rechts neben Handbuch. „Log“ öffnet das Betriebsprotokoll.
- Speichern und Laden unter Optionen → Spielstand. Speichern/Laden nutzt einen IndexedDB-Platz im aktuellen Browser und Origin. Privatmodus, Browserdatenlöschung oder ein anderer Port können den Zugriff verändern. Die Onlinefassung und die lokale Vorschau haben getrennte Speicherplätze.
- Spielstände verwenden Format v38 mit Portalen an den Streckenenden, Stellwerksmodus, Warenwirtschaft, Wagenaufträgen, Ladungsmassen, Betriebsarten, Wasser, laufenden Lokdiensten, vorbereiteten Fahrstraßen, laufenden Fahraufträgen, Gleismarkern, Streckenblöcken, Blockstellen und vorgemerkten Zielen nach Richtungswechsel. Es wird nur das aktuelle Format geladen; ältere Spielstände werden abgewiesen.

## Tastatur

Häufige Aktionen sind per Taste erreichbar, abhängig von der Auswahl: Karte mit W A S D oder den Pfeiltasten verschieben, + / − zoomen, 0 einpassen, Leertaste Pause, 1–4 Tempo, N nächste Lok, B Stellwerkleiste, Esc abbrechen, Shift gedrückt halten für Zug-, Gleis- und Wagennummern. Mit ausgewählter Lok: Z Fahrziel, H Anhalten, R Richtung, K Ankuppeln, T Rangier-/Zugfahrt. In der Stellwerkleiste wechseln Q/E das Stellwerk; bei ausgewählter Weiche stellt U um, bei ausgewähltem Signal G. Die vollständige Liste und das Umbelegen der Tasten finden sich im Spiel unter Optionen → Tastatur.

Die Zielmarkierung der ausgewählten Lok liegt über den Fahrzeugbildern. Unter „Optionen → Ansicht → Fahrtziel der Lok anzeigen“ lässt sie sich unabhängig von Fahrstraßen- und Signalmarkierungen abschalten; das gilt auch bei pausierter Simulation.
