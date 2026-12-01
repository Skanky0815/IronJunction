# IronJunction · Rail & Freight

Ein lokaler, browserbasierter Eisenbahnbetriebs-Prototyp mit einzeln persistenten Güterwagen. Der vorbereitete Bahnhof **Falkenried** enthält vier Bahnhofsgleise, neun stellbare Weichen, vier örtliche Hebelstellwerke, zwei Industrieanschlüsse, eine erreichbare Lokstation mit Reparatur, Kohle und Wasser, eine preußische T3 und sechs kurze offene/gedeckte Güterwagen der Zeit um 1920. Eine G8.1 kann zusätzlich mit sechs Wagen aus Lindenau angefordert werden. Die frühere kreuzende Werksverbindung ist entfernt; beide Anschlüsse bleiben getrennte Stumpfgleise. Die Stellwerke stehen nahe ihren Gleisgruppen.

## Im Browser spielen

[**IronJunction auf GitHub Pages starten**](https://skanky0815.github.io/IronJunction/)

Ein Eisenbahnbetriebsspiel im Preußen der Zeit um 1920: mit der T3 rangieren, Wagen zustellen und beladen, wiederkehrende G8.1-Übergaben abfertigen und die T11 am Bahnsteig empfangen. Mechanische Hebelstellwerke, Formsignale, Bremswege und Fahrstraßen sichern den Betrieb. Manuelle und automatische Stellwerksbedienung sind verfügbar.

Der aktuelle Stand ist ein spielbarer Prototyp. Spielstände liegen nur im jeweiligen Browser. Die Onlinefassung und die lokale Vorschau haben getrennte Speicherplätze.

## Lokal starten

Voraussetzungen: Node.js 22.12+ oder 24+, pnpm 11 (alternativ npm).

```sh
pnpm install
pnpm dev
```

[Spiel im Browser öffnen](http://127.0.0.1:5173/). Vite lädt Änderungen automatisch nach. Bei Änderungen am Worker wird die Simulation neu gestartet. Vorher über das Diskettensymbol speichern und anschließend über das Ladesymbol wiederherstellen. Der Entwicklungsserver muss während der Vorschau weiterlaufen.

Alternativ: `npm install` und `npm run dev`. Die eingecheckte `pnpm-lock.yaml` ist die maßgebliche Abhängigkeitssperre. Keine externen Assets, kein Backend und kein Konto erforderlich. Nach dem Build kann `dist/` von einem beliebigen lokalen HTTP-Server bereitgestellt werden; `file://` unterstützt Worker nicht zuverlässig. Die App besitzt derzeit keinen Service Worker zur Offline-Installation.

## Bedienung

- Karte ziehen; Mausrad oder +/− zoomen. „Karte einpassen“ zeigt das ganze Netz. „Weiche/Signal im Detail“ vergrößert das gewählte Bauteil.
- Gleis 1 ist die Durchfahrt. **Gleis 2 – Übergabe I** und **Gleis 3 – Übergabe II** sowie **Gleis 4 – Übergabe III** liegen parallel darüber und sind an beiden Enden durch Gleisharfen angebunden. Ein Bahnsteig mit Wasserkran liegt an Gleis 1. Vor den Einmündungsweichen stehen **Gruppenausfahrsignal P** nach Osten und **Q** nach Westen; Gleis 1 besitzt eigene Ausfahrsignale **P1/Q1**. örtliche Gleissperrsignale sichern die einzelnen Gleise.
- **Stellwerke** öffnen oder ein Gebäude anklicken: Fw bedient den Westkopf, Fo den Ostkopf, Ai die Industrieanschlüsse und Bw die Lokstation. Die blauen Weichenhebel zeigen ihre Lage, Sperrgrund und zugehörige Weichenlaterne. Für Übergabe I W01 auf Gleisharfe und W02 auf Gleis 2 stellen. Für Übergabe II W02 auf Fortsetzung und W08 auf Gleis 3 stellen; für III W08 auf Gleis 4. Östlich entsprechend W04/W03/W09 bedienen.
- **Rangierfahrt** gibt die zugehörigen Gleissperrsignale frei; Hauptsignale bleiben Hp 0. **Zugfahrt** benötigt Hauptsignalfreigaben und einen vollständig freien Fahrweg. Die Betriebsart lässt sich nur ohne Festlegung und Lokdienst ändern. Rangieren ist auf 18 km/h begrenzt, Zugfahrten im vorbereiteten Netz auf höchstens 28,8 km/h.
- Lok auswählen, **Fahrziel setzen**, dann auf ein erreichbares Gleis klicken. Die Lok fährt auf freiem, gesichertem Weg selbstständig los. Festlegen und Starten sind für diesen Fahrauftrag nicht zusätzlich erforderlich.
- Bei Halt endet die Annäherung fünf Meter vor dem zuständigen Signal. Das ursprüngliche Ziel bleibt erhalten. Nach Signalfreigabe übernimmt die Lok eine passende Vorbereitung und fährt nach erneuter vollständiger Fahrwegprüfung automatisch weiter.
- Am Ziel oder Kuppelhalt wird die Fahrzeugfahrstraße automatisch aufgelöst. Belegte Weichen bleiben durch die tatsächlichen Fahrzeuge geschützt. „Anhalten“ bricht den Auftrag mit Betriebsbremsung ab; bei einer wartenden Lok heißt die Aktion „Fahrauftrag abbrechen“.
- Die T3 beschleunigt abhängig von der Verbandsmasse und bremst vorausschauend. **Anhalten** löst eine Betriebsbremsung aus und behält die Festlegung während des Ausrollens bei.
- Zum Kuppeln ein Ziel hinter der abgestellten Wagengruppe wählen. Die Lok hält einen Meter davor. Am Kuppelhalt **Ankuppeln**, dann bei Bedarf **Richtung wechseln**. In der Verbandliste **Hier trennen** wählen, um Wagen abzustellen.
- Fahnensymbol: Signalinspektor. Rote Signalhebel fordern Freigabe an oder halten ein Signal gesperrt. Erst eine festgelegte Fahrstraße erzeugt Fahrt. Anzeige: Signal 7 / Hp 0, 8a / Hp 1, 8b / Hp 2 sowie Gleissperrsignale 14/14a. Die historischen Bedeutungen werden vereinfacht; die Hp-Bezeichnungen dienen der Orientierung.
- Weichenlaternen zeigen den geraden bzw. abzweigenden Strang. + bedeutet gerader Strang, − Abzweig; Links-/Rechtsweichen werden passend gespiegelt.
- **Lokdienst · Reparatur und Versorgung** im Lokinspektor öffnen. „Lokstation zeigen“ vergrößert den Schuppen. Von der Westzufahrt Richtung wechseln und W07 auf Lokschuppen stellen; „Fahrziel Lokschuppen“ merkt den Versorgungsstand vor. Nach Ankunft und Auflösung sind Bekohlung (30 s), Wasser (45 s) und Reparatur (120 s Betriebszeit) möglich. Die Lok muss für Kohle/Reparatur allein in den letzten 60 m stehen. Am Bahnsteigkran (Gleis 1, 300 m ab Westweiche; Kartenposition x=600) gibt es Wasser auch mit Wagen. Pause hält die Dienste an.
- Pause, Betriebszeit und 1×/2×/4×/8× stehen oben rechts neben Handbuch. „Log“ öffnet das Betriebsprotokoll.
- Speichern/Laden nutzt einen IndexedDB-Platz im aktuellen Browser und Origin. Privatmodus, Browserdatenlöschung oder ein anderer Port können den Zugriff verändern.

Die Gleise liegen im Abstand von 1,435 m auf zusammengesetzten Bögen und Geraden. Der Inspektor zeigt Kurvenradius, Herzstücklage und Freimeldebereich. Die vier Stellwerke sind vorbereitet; freie Gebäudeplatzierung und Gleisbau sind noch keine Bauwerkzeuge.

Spielstände verwenden Format v22 mit Stellwerksmodus, Wagenaufträgen, Ladungsmassen, Betriebsarten, Wasser und laufenden Lokdiensten. Bekannte v1/v2-Stände werden auf neue Geometrie und T3-Fahrzeugpark abgebildet und angehalten. IDs und Reihenfolge bleiben erhalten; Weltpositionen und Längen können sich ändern. Der Originalstand wird beim Laden nicht überschrieben. Bekannte v3-Stände werden auf die Gleisharfe abgebildet; bisherige Fahrstraßen werden als Zugfahrten mit neu berechneten Sicherungsressourcen übernommen. V4-Stände werden mit neu berechneten Sicherungsressourcen übernommen. Zustände, deren Verbandspfad die entfernte Werksverbindung benutzt, sowie sonst nicht sicher abbildbare Stände werden ohne Überschreiben des Originals abgewiesen. Bekannte v5-Stände erhalten den passenden Stellwerksmodus und neue Aufträge; bereits akzeptierte Abholmeldungen werden übernommen. Bekannte v6-Stände werden auf v7 übernommen; aktive v9-Fahrten, Ladearbeiten, Lokdienste und der Übergabedienst werden deterministisch fortgesetzt.

## Stellwerksbedienung wählen

Oben neben dem Betriebsnamen steht **Stellwerk: Manuell / Automatisch**. Zum Wechsel müssen alle Fahrstraßen aufgelöst sein.

- **Manuell** (Standard): Weichen und Signalhebel selbst bedienen. Laufende Fahraufträge warten bei Halt oder fehlendem Fahrweg und fahren nach Freigabe automatisch weiter. Vorbereitete Fahrstraßen sind weiterhin unabhängig von Fahrzeugaufträgen möglich.
- **Automatisch:** Benötigte Weichen werden vor jeder Buchung unter Sperrprüfung gestellt; bei Fehlern werden Stelländerungen zurückgenommen. Haltanforderungen, Belegungen und fremde Fahrstraßen gelten unverändert. T3, G8.1 und T11 starten und beenden ihre Fahrtabschnitte selbstständig.

## Wagenaufträge und Ladearbeiten

**Aufträge** zeigt Ziel, Ladeart, Tonnage, Fortschritt und Abholreife jedes Wagens. Anfangs holen drei offene Wagen je **15 t Schotter am Schotterwerk**; drei gedeckte Wagen bringen je **8 t Stückgut zum Entladen ins Sägewerk**. Die zusätzlichen gedeckten G8.1-Wagen holen je **12 t Holz im Sägewerk**.

Die Wagen vollständig in der goldenen Ladezone am richtigen Anschluss abstellen (letzte 120 m, mindestens 2 m vor Gleisende frei). Am Ziel anhalten und **Ladearbeiten starten** im Fahrzeug- oder Auftragsinspektor wählen. Die T3 darf angekuppelt bleiben. Gleich geeignete Wagen eines Verbands werden parallel bedient. Währenddessen sind Bewegung, Kuppeln und Teilen gesperrt.

Schotter laden dauert 90 s, Holz 120 s, Stückgut entladen 60 s Betriebszeit. Pause hält die Arbeiten an; 8× beschleunigt sie. Die Ladung wird fortlaufend verändert und zusätzlich zur Leermasse in der Beschleunigungsrechnung berücksichtigt. Fortschritt, Tonnen und Wagen-ID bleiben beim Speichern erhalten. Nach Abschluss zeigt der Wagen **Abholbereit** und Ziel **Lindenau · Übergabe**. Erst ein aus erledigten Wagenaufträgen zusammengestellter Zug kann zur G8.1-Abholung gemeldet werden.

## G8.1-Übergabezug

Oben **Übergabe → Übergabezug G 8.1 anfordern** wählen. Zusätzlich zu den vorhandenen sieben Fahrzeugen entstehen G8.1 und sechs Leerwagen am äußeren Streckenrand bei Lindenau. Der Streckendienst fährt zunächst selbstständig bis fünf Meter vor das erste Einfahrsignal N und hält dort. Die freie Anfahrt endet vor dem Signal und benötigt keine Einfahrterlaubnis. Erst die gesicherte Einfahrstraße erlaubt die Weiterfahrt als Zugfahrt nach Übergabe III. Dort kuppelt die Wagen ab und fährt als Rangierfahrt über den Westkopf heraus. Danach setzt die G8.1 über das freie Durchfahrgleis wieder auf die östliche Strecke um. Signal-Haltanforderungen, Belegungen und Spielerfahrstraßen werden respektiert; die Übergabeseite zeigt den Wartegrund. **G 8.1 anzeigen** vergrößert die aktuelle Lokposition.

Die T3 sollte die Westzufahrt zum Umsetzen räumen, z. B. in die Lokstation fahren und ihre Fahrstraße auflösen. Anschließend kann sie die gelieferten Wagen verteilen und einen Abholzug aus beliebigen vorhandenen Wagen zusammenstellen. Der Wagenzug muss allein auf Übergabe I, II oder III stehen, mindestens 90 m von beiden Gleisenden entfernt. Fahrstraße auflösen, T3 abkuppeln und das Gleis räumen. Auf der Übergabeseite **Zug … zur Abholung melden** wählen. Die G8.1 fährt als Rangierfahrt heran, kuppelt, wechselt die Richtung und zieht den Zug als Zugfahrt nach Lindenau.

Der automatische Lokführer verwendet dieselbe Fahrphysik und Sicherung wie Spielerfahrten. Seine Stellwerksbedienung folgt dem gewählten manuellen oder automatischen Modus; die G8.1 und der gemeldete Abholzug können währenddessen nicht vom Spieler umgesteuert oder geteilt werden. Fahrzeugidentitäten bleiben auch auf der äußeren Strecke erhalten. Nach dem ersten Anfordern sind wiederkehrende Übergaben aktiv; der Takt ist unter Übergabe → Güterübergabe einstellbar. Ein neuer Umlauf beginnt nach Abschluss und frühestens nach 120 Betriebssekunden Wendezeit. Die Fertigmeldung erfolgt ausdrücklich durch den Spieler und prüft jetzt die abgeschlossenen Lade-/Entladeaufträge. Auftragsabrechnung bleibt offen.

## Prüfen

```sh
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
pnpm format:check
```

Die Tests prüfen den vollständigen Rangierablauf, Beschleunigungs-/Bremsgrenzen, kurze und lange Zielentfernungen, Kuppelhalt, Weichenfreigabe nach dem letzten Fahrzeug, abgewiesene Gegenfahrten, konfliktfreie parallele Fahrten sowie v1/v2/v3/v4/v5/v6-Migration und fortgesetzte v7-Fahrten, Ladearbeiten, Lokdienste und den vollständigen G8.1-Übergabeablauf. Playwright bedient zusätzlich die Hebelstellwerke, prüft Verriegelung/Freigabe und beobachtet die Betriebsbremsung bis zum Stillstand.

## Dokumentation

- [Architektur](docs/ARCHITECTURE.md)
- [Spielentwurf](docs/GAME_DESIGN.md)
- [Roadmap](docs/ROADMAP.md)
- [Aktueller Stand und Grenzen](docs/STATUS.md)
- [Implementierungsplan](docs/IMPLEMENTATION_PLAN.md)
- [ADR 0001](docs/adr/0001-simulation.md)

- [ADR 0002 – Fahrdynamik, Reservierungen und Stellwerke](docs/adr/0002-motion-reservations-interlocking.md)

- [ADR 0003 – Gleisgeometrie und Kreuzungsressourcen](docs/adr/0003-track-geometry.md)
- [Historische Ausrichtung und Quellen](docs/HISTORICAL_REFERENCE.md)

- [ADR 0004 – Betriebsarten, Gleisharfen und Lokdienste](docs/adr/0004-modes-depot-yard.md)

- [ADR 0005 – G8.1-Übergabedienst und entfernte Werkskreuzung](docs/adr/0005-visiting-freight.md)

- [ADR 0006 – Stellwerkswahl und Wagenaufträge](docs/adr/0006-interlocking-cargo.md)

## Streckendienste und Signalhalt (0.7)

Unter **Übergabe → Personenverkehr** lässt sich eine T11 mit drei preußisch gestalteten Abteilwagen einsetzen. Sie hält 60 Betriebssekunden am Bahnsteig und fährt abwechselnd nach Westhafen und Lindenau. Takte und Pausen verwenden Betriebszeit. Aussetzen beendet die laufende Fahrt; verspätete Fahrten werden nicht gesammelt nachgeholt. Güter- und Personenzüge warten außerhalb aufeinander. Die T3 kann weiterhin räumlich getrennt rangieren.

Die G8.1 bringt pro Umlauf sechs neue Wagen mit eigenen Aufträgen. Der Spieler meldet den fertigen Abholzug; erst danach kann der nächste Umlauf folgen. Abholzüge dürfen einschließlich Lok höchstens 200 m lang sein. Abgefahrene Fahrzeuge und Aufträge bleiben im Archiv erhalten. Die G8.1 wartet zwischen Zustellung und Abholung außerhalb des sichtbaren Netzes und versperrt die Personenstrecke nicht.

Im manuellen Stellwerk gilt **Fahrziel wählen → Weichen/Fahrstraße vorbereiten → Signal freigeben**. Die Fahrt beginnt selbstständig. Signalhebel sind während der Vorbereitung bedienbar und während der autorisierten Durchfahrt gesperrt. Die T3 fährt bei einem Halt zeigenden zuständigen Signal bis fünf Meter davor; ihr Ziel bleibt gespeichert. Bei Rangierfahrten gelten Gleissperrsignale, bei Zugfahrten zusätzlich Hauptsignale. In beiden Stellwerksmodi fährt sie nach Freigabe und erneuter Fahrwegprüfung weiter. Rot-weiße Grenzzeichen markieren die Trennung der Fahrzeuglichträume an den Weichen.

## Fahrstraße ohne Auftrag vorbereiten (0.8)

In jedem Stellwerk ist **Fahrstraße sperren** immer sichtbar. Die Simulation erkennt den Fahrweg aus den aktuellen Weichenlagen und zeigt die möglichen Verbindungen direkt als **Signal → Gleis** an. Es gibt keine Auswahlfelder für Startsignal, Zielgleis oder Haltepunkt. Den angezeigten Fahrweg sperren und anschließend den zugehörigen Signalhebel freigeben. Bei einer Zugfahrstraße ab A wird auch das unmittelbar davor stehende SpW bedienbar. Beide Signale bleiben zunächst auf Halt und werden einzeln freigegeben. Dafür wird weder ein Lokauftrag noch ein anwesendes Fahrzeug benötigt.

Die Vorbereitung reserviert den echten Fahrweg und verriegelt seine Weichen. Belegungen und widersprüchliche Fahrstraßen verhindern die Festlegung. Signalhebel bleiben bedienbar. Ohne Fahrt bewegt sich kein Fahrzeug. Ein späterer Auftrag mit passender Betriebsart und gerichtetem Fahrweg übernimmt die Vorbereitung atomar; der tatsächliche Haltepunkt darf abweichen und wird erneut vollständig auf Konflikte geprüft. Andere Fahrten bleiben gesperrt. Vorbereitungen können ausdrücklich aufgelöst werden und bleiben beim Speichern erhalten.

Spielstand v8 ergänzt diese auftragsunabhängigen Fahrstraßen. V7-Stände werden mit leerer Vorbereitungsliste und unveränderten Fahrzeugpositionen übernommen.

## Laufender Fahrauftrag (0.9)

Ein gewähltes Ziel bleibt als `journey` bis zur Zielankunft, zum Kuppelhalt oder zum Abbruch bestehen. Die Lok beschleunigt und bremst weiter mit derselben Fahrphysik. Bei falschen manuellen Weichen fährt sie höchstens bis zum nächsten zuständigen Signal und wartet auf den passenden Fahrweg. Fehlgeschlagene Buchungen behalten das Ziel; Vorbereitungen werden erst bei erfolgreicher vollständiger Reservierung übernommen. Nach manuellem Anhalten wird der alte Auftrag nicht wieder aufgenommen.

Format v9 speichert laufende Fahraufträge. Vorgemerkte Ziele und vorbereitete Fahrzeugfahrten aus v8 werden beim Laden in diesen Ablauf übernommen, ohne Positionen zu versetzen. Die historischen expliziten Fahrbefehle bleiben für ältere Stände erhalten.

## Korrigierte Ausfahrsignale (0.10)

Das Bahnsteiggleis besitzt ein eigenes Ausfahrsignal nach Osten (P1) und Westen (Q1), jeweils vor der Hauptgleisweiche. Die Übergabegruppe benutzt P auf dem gemeinsamen östlichen Harfengleis vor W04 und Q auf dem westlichen Harfengleis vor W01. Die Signale stehen außerhalb des jeweiligen geometrischen Weichenbereichs. Hauptgleisfahrten geben ausschließlich ihre eigenen Ausfahrsignale frei; Rangierfahrten beachten weiterhin die gerichteten Gleissperrsignale.

Format v10 übernimmt bekannte v9-Stände mit unveränderten Fahrzeugpositionen und neu berechneten Signalerlaubnissen. Eine alte Vorbereitung vom versetzten Signal P wird mit Betriebsmeldung aufgelöst. Wartende Fahraufträge behalten ihr Ziel; ein bereits begonnener alter Signalhalt wird regulär beendet.

## Erkannter Fahrweg (0.11)

**Weichen stellen → erkannten Fahrweg sperren → Signal freigeben.** Beim Sperren wird die Weichenlage erneut geprüft und der wirkliche Weg verriegelt. Das Startsignal bleibt dabei auf Halt. Im manuellen Modus sind Signalhebel ohne zugehörige Fahrstraße gesperrt; wartende Fahraufträge fahren nach Freigabe selbstständig weiter. Am nächsten noch nicht gesicherten Signal wird erneut gehalten. Im Automatikmodus bleibt die automatische Fahrwegbedienung verfügbar.

Die Stellwerksbedienung liegt als horizontale Leiste unter der Karte: Weichenhebel, Signalhebel und daneben kompakte Fahrstraßenschalter wie **N – Gl1**. Die Reiter Fw/Fo/Ai/Bw wechseln die örtliche Hebelbank. Die Schalter erkennen den Fahrweg aus der Weichenlage; erneutes Klicken löst eine noch nicht übernommene Vorbereitung auf. Bei schmalen Fenstern lässt sich die Leiste horizontal scrollen.

## GitHub Pages und Entwicklung

Die Workflow-Datei [pages.yml](.github/workflows/pages.yml) prüft TypeScript, ESLint, Formatierung, Simulation und Browserbedienung. Nach erfolgreicher Prüfung von `main` wird das Spiel automatisch auf GitHub Pages veröffentlicht. Pull Requests werden geprüft, aber nicht veröffentlicht.

Der Build setzt den Repository-Pfad mit `pnpm build --base=/IronJunction/`. Dadurch laden auch JavaScript, Web Worker und Grafikmodule unter der Pages-Unteradresse. Der lokale Entwicklungsserver bleibt unverändert unter `http://127.0.0.1:5173/` erreichbar. Die Einrichtung folgt der [Vite-Anleitung für GitHub Pages](https://vite.dev/guide/static-deploy.html#github-pages).

```sh
pnpm typecheck
pnpm lint
pnpm format:check
pnpm test
pnpm exec playwright install chromium
pnpm test:e2e
pnpm build
```

Die Architektur und bekannte Grenzen stehen in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) und [docs/STATUS.md](docs/STATUS.md). Historische Quellen und vereinfachte Darstellungen sind in [docs/HISTORICAL_REFERENCE.md](docs/HISTORICAL_REFERENCE.md) dokumentiert. Grafikstudien unter `outputs/` und temporäre Arbeitsdateien unter `work/` bleiben lokal; veröffentlicht werden Spielcode, Tests und Dokumentation.

## Kartenansicht und Hebelbank

Die Karte behält beim Öffnen, Wechseln und Schließen der Stellwerkleiste ihre Position und ihren Zoom. **Ansicht** in der linken Seitenleiste öffnet **Ansicht & Stellwerk**: Manuell/Automatisch, Fahrstraßen bei Hover, Signale/Weichen bei Hover, Gleisnamen und Blockabschnitte. Blockabschnitte zeigen die Blöcke (begrenzt durch Hauptsignale und Grenzzeichen der Weichen) farbig (grün frei, gelb reserviert, rot besetzt) und markieren Signalstandorte mit einem Querstrich über das Gleis. Die Kopfzeile der Stellwerkleiste zeigt Freimeldelampen für die Blöcke des Stellwerks; der Tooltip nennt den belegenden Verband oder die reservierende Fahrstraße. Hover-Markierungen erscheinen nur im ausgewählten Stellwerk über dem zugehörigen Bedienhebel oder Fahrstraßenschalter. Die Anzeigeschalter verändern keine Verriegelung.

Alle möglichen Fahrstraßentasten bleiben dauerhaft in zwei Reihen sichtbar. Nicht eingestellte Wege zeigen **WEICHEN**; der Tooltip nennt die benötigten Stellungen. Nur der eingestellte Weg lässt sich sperren. Die größeren Hebel benötigen keine zusätzlichen Gruppenüberschriften oder Frei-Anzeigen. Weitere Schalter sind seitlich erreichbar. Fw, Fo, Ai und Bw folgen demselben Konfigurationsmodell; A/SpW und F/SpO sind ausdrücklich verbundene Signalstellen.

Eine Rangierfahrt mit Ziel kann nach Freigabe von SpW auch eine passende Vorbereitung ab A übernehmen, während A Hp 0 zeigt. Zugfahrten benötigen weiterhin das Hauptsignal. Gleisnamen und weiße Gebäudeschilder verwenden normale Schrift mit fester Bildschirmgröße; Gleisnamen bleiben abschaltbar und überdecken sich auch in der Übersicht nicht. Zeit, Pause/Tempo und Log befinden sich oben rechts neben Handbuch.

## Einfahrt Ost und Vorsignal (0.12)

Ai bedient N, W05/W06, Vn und die Industrie-Sperrsignale SpS/SpM. Fo bedient F vor W04 und die Bahnhofsgleise. Vn steht 250 m vor N und folgt dessen Fahrtbild automatisch: aufrechte gelbe Scheibe bei Halt erwarten, waagerecht weggeklappte Scheibe bei Fahrt erwarten. Das zweibegriffige Formvorsignal besitzt keinen Hebel, keine eigene Fahrstraße und löst keinen Signalhalt aus. Spielstände bis v11 werden nach v12 übernommen; Fahrzeugpositionen und aktive Fahrten bleiben erhalten. Frühere durchgehende N-Vorbereitungen enden jetzt vor F.

## Getrennte östliche Einfahrten (0.13)

Ai ist wieder vorhanden. N besitzt einen Flügel und zeigt Hp 0 / Hp 1. Die Vorbereitung **N – F** sichert nur den Weg über W06 und W05 bis fünf Meter vor F. W04 und die Gleisharfe bleiben bei Fo unabhängig bedienbar. Das vorhandene zweiflügelige F steht vor W04 und gibt die innere Einfahrt mit Hp 1 / Hp 2 frei; SpO bleibt seine Rangierfreigabe. Die Lok hält bei fehlender Fo-Freigabe vor F und behält ihr Ziel. Ai kann den Zulauf freigeben, bevor die Bahnhofsweichen gestellt sind. Vn folgt weiter automatisch N, ohne Hebel.

## Industrie-Einfahrt SpI und Betriebsarten (0.14)

Das Gleissperrsignal **SpI** steht auf der östlichen Zufahrt vor dem Weichenbereich W05, Fahrtrichtung Industrie. Ai bedient Hebel und Fahrstraßen nach Sägewerk, Schotterwerk oder Osten. Rangierfahrten warten davor und fahren nach gesperrtem Fahrweg und Signalfreigabe mit gespeichertem Ziel weiter; Hauptsignale bleiben Hp 0. Auch Zugfahrten beachten SpI innerhalb ihrer gesicherten Zugfahrstraße.

G8.1 mit Übergabewagen und T11 mit Personenwagen fahren ihre Ein- und Ausfahrten als Zugfahrten, einschließlich der Reservierung des gesamten Verbands. Umsetzen und Heranfahren zum Kuppeln bleiben Rangierfahrten. Ein abgewiesener Betriebsartwechsel beendet den Dispositionsversuch, bevor eine Fahrt in der falschen Betriebsart gestartet werden kann. Spielstand v13 übernimmt bekannte v12-Stände mit unveränderten Fahrzeugpositionen und ergänzt SpI in laufenden Sicherungsressourcen. Neue Signalhalte behalten das vorgemerkte Ziel.

## Auswahlrahmen und Signalstelle F/SpO

Im Popup **Ansicht & Stellwerk** schaltet **Auswahlrahmen anzeigen** die Rahmen an ausgewählten Stellwerken, Lokomotiven und Wagen ein oder aus. Die Auswahl, Hebel-Hervorhebungen, Fahrstraßen und Kamera bleiben davon unabhängig. Die Option wirkt auch bei pausierter Simulation.

In Einfahrtrichtung steht SpO jetzt vor F. Beide bilden eine kombinierte Signalstelle: Zugfahrten erhalten ihre Freigabe ausschließlich über F; ein nicht separat freigegebenes SpO verursacht keinen weiteren Zughalt. Das sichtbare Fahrtbild von SpO folgt dabei der gesicherten Hauptsignalfreigabe. Für Rangierfahrten ist weiterhin allein die Rangierfreigabe von SpO maßgebend, während F Hp 0 zeigt. Unabhängige Gleissperrsignale wie SpI bleiben auch für Zugfahrten wirksam. Spielstände v13 werden nach v14 übernommen, laufende Reservierungen neu zugeordnet und alte Zugwarteziele vor SpO auf F übertragen.

Alte Rangierhalte am versetzten SpO behalten ihr Ziel. Ein bereits begonnener Bremsanlauf endet ohne Positionssprung am bisherigen Haltepunkt; die neue Signalstelle innerhalb dieses schon reservierten Bremswegs erhält dafür die bestehende Fahrterlaubnis. Anschließend wird das gespeicherte Ziel mit der neuen Signallage erneut geprüft.

## Gerade Ladegleise und Anlagenanordnung

Sägewerk und Schotterwerk erhalten hinter ihren bestehenden Zufahrtsbögen jeweils 150 m gerades Ladegleis. Die vollständige Ladezone liegt damit auf der Geraden neben der Werkhalle. Die kleineren Gebäudedubletten entfallen. Die Straße zwischen Bahnhof und Industrie liegt östlich der Bahnhofsgleisharfe. Stellwerke stehen passend zur Seilzugführung; die Leitungen laufen unter die Gebäuderückseite statt sichtbar darüber.

Spielstand v15 übernimmt die erweiterten Anschlussgleise und ordnet dortige Fahrzeuge und Ziele mit erhaltenem Abstand zum Gleisende neu zu. Die vorherige Bahnsteig-, Hauptgleis- und Übergabegeometrie bleibt erhalten. Auf Nutzerwunsch wurden für diese Änderung keine Tests ausgeführt.

## Westvorsignal und Signalstandorte

Vv kündigt V automatisch mit einem zweibegriffigen Formvorsignal an. Es steht im kompakten Westzulauf 200 m vor V, gehört zu Bw und besitzt weder Hebel noch eigene Fahrstraße. SpS und SpM stehen jeweils drei Meter außerhalb des Weichenfreihaltebereichs von W05 beziehungsweise W06. F und SpO stehen auf der Bahnhofseite der Straße, fünf Meter auseinander wie A und SpW; für Zugfahrten bleibt F maßgebend. Spielstand v16 übernimmt bekannte v15-Stände, erhält Fahrziele und berücksichtigt die versetzten Signale beim Fortsetzen. Tests wurden auf Nutzerwunsch nicht ausgeführt.

## Gerades Bw-Gleis

Hinter der gebogenen Zufahrt erhält das Bw 90 m gerades Gleis. Schuppen, Untersuchungsbereich, Bekohlung und Wasser stehen passend an diesem geraden Abschnitt; die letzten 60 m für Lokdienste liegen vollständig auf der Geraden. Der dunkelgraue Gebäudestreifen hinter den Bahnhofsgleisen entfällt. Spielstand v17 berücksichtigt das verlängerte Bw-Gleis und erhält dort die Abstände der Fahrzeuge und Ziele zum Gleisende. Tests wurden auf Nutzerwunsch nicht ausgeführt.

Die Stellwerke stehen jetzt näher an den Gleisen: Fw und Fo zehn Meter, Ai zwölf Meter und Bw etwa fünfzehn Meter südlich des Hauptgleises. Die Seilzugbündel verlaufen entsprechend enger zwischen Gebäude und Gleis. Spielstand v18 übernimmt v17 mit den neuen Gebäudepositionen; Fahrzeugpositionen und Fahrstraßen bleiben dabei erhalten. Tests wurden auf Nutzerwunsch nicht ausgeführt.

Signal B (Ausfahrt West) wird von Bw bedient. Hebel, Fahrstraßenschalter und Seilzug folgen dieser zentralen Zuordnung. Bekannte v18-Spielstände werden nach v19 übernommen; Fahrzeugpositionen und bestehende Reservierungen bleiben erhalten. Keine Tests ausgeführt.
