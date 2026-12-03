# Stellwerksanleitung Falkenried

Diese Anleitung erklärt die Bedienung der vier örtlichen Hebelstellwerke von Falkenried und die Blockstellen Lindenau (Bk) und Westhafen (Bkw): Weichen, Signale, Blöcke, Fahrstraßen, Flankenschutz sowie Zug- und Rangierfahrten. Alle beschriebenen Funktionen sind im aktuellen Stand (Spielstandformat v25) vorhanden. Noch nicht umgesetzte Dinge sind ausdrücklich als **geplant** gekennzeichnet.

Die Bildschirmfotos stammen aus dem laufenden Spiel (Fenster 1440 × 1000 Pixel, manuelles Stellwerk, Ausgangslage eines neuen Spiels).

## Inhalt

1. [Überblick](#überblick)
2. [Die vier Stellwerke](#die-vier-stellwerke)
3. [Aufbau der Stellwerksleiste](#aufbau-der-stellwerksleiste)
4. [Weichen](#weichen)
5. [Signale und Signalbilder](#signale-und-signalbilder)
6. [Halttafeln, Rangierhalttafeln und Prellböcke](#halttafeln-rangierhalttafeln-und-prellböcke)
7. [Blöcke und Gleisfreimeldung](#blöcke-und-gleisfreimeldung)
8. [Fahrstraßen](#fahrstraßen)
9. [Flankenschutz und Zustimmung](#flankenschutz-und-zustimmung)
10. [Streckenblock Westhafen und Lindenau](#streckenblock-westhafen-und-lindenau)
11. [Zugfahrt und Rangierfahrt](#zugfahrt-und-rangierfahrt)
12. [Manueller und automatischer Stellwerksbetrieb](#manueller-und-automatischer-stellwerksbetrieb)
13. [Schritt für Schritt](#schritt-für-schritt)
14. [Typische Fehler und ihre Behebung](#typische-fehler-und-ihre-behebung)
15. [Grenzen und geplante Erweiterungen](#grenzen-und-geplante-erweiterungen)

## Überblick

Fahrzeuge fahren in Falkenried nie „einfach so“. Jede Fahrt braucht

- eine **Fahrstraße**: einen durchgehend eingestellten, gegen andere Fahrten gesicherten Weg aus Weichen und Gleisabschnitten,
- eine **Signalfreigabe** an jedem zuständigen Signal auf diesem Weg und
- für Zugfahrten **freie Blöcke** bis zum Ziel.

Der Lokführer fährt selbstständig, sobald alles stimmt. Du wählst am Fahrzeug nur das Ziel; vor einem Halt zeigenden Signal hält die Lok zehn Meter davor, behält ihr Ziel und fährt nach der Freigabe von selbst weiter.

Die grundsätzliche Bedienfolge im manuellen Stellwerk lautet:

**Ziel wählen → Weichen umlegen → Fahrstraße sperren → Signal freigeben → Fahrt → befahrene Fahrstraße auflösen**

## Die vier Stellwerke

| Stellwerk | Name                  | Weichen       | Signalhebel                           | Ohne Hebel   | Streckenblock |
| --------- | --------------------- | ------------- | ------------------------------------- | ------------ | ------------- |
| **Fw**    | Falkenried West       | W01, W02, W08 | SpW, A, Q, Q1, Sp1w, Sp2w, Sp4w, Sp3w | –            | –             |
| **Fo**    | Falkenried Ost        | W09, W03, W04 | Sp3o, Sp4o, Sp2o, Sp1o, P1, P, F, SpO | –            | –             |
| **Ai**    | Anschlüsse Industrie  | W05, W06      | SpI, SpS, SpM, N                      | Vorsignal Vn | Lindenau      |
| **Bw**    | Lokstation West       | W07           | V, SpD, B, SpDw                       | Vorsignal Vv | Westhafen     |
| **Bk**    | Blockstelle Lindenau  | –             | Bk1, Bk2 (Blocksignale)               | Vbk1, Vbk2   | Lindenau      |
| **Bkw**   | Blockstelle Westhafen | –             | Bkw1, Bkw2 (Blocksignale)             | Vbkw1, Vbkw2 | Westhafen     |

Wichtige Signale und ihre Aufgabe:

- **A** Einfahrt West (zweiflügelig) mit dem kombinierten Gleissperrsignal **SpW** (Westkopf, Rangieren) fünf Meter davor.
- **F** innere Einfahrt Ost vor W04 (zweiflügelig) mit dem kombinierten Gleissperrsignal **SpO**.
- **N** Einfahrt Ost von Lindenau, angekündigt durch das Vorsignal **Vn** (250 m davor).
- **V** Einfahrt von Westhafen, angekündigt durch das Vorsignal **Vv** (200 m davor); **B** Ausfahrt nach Westhafen.
- **P1 / Q1** Ausfahrt aus dem Bahnsteiggleis Gl1 nach Osten bzw. Westen, jeweils mit dem kombinierten Gleissperrsignal **Sp1o** bzw. **Sp1w** fünf Meter davor.
- **P / Q** Gruppenausfahrsignale der Übergabegleise Gl2–Gl4 (Übergabe I–III) nach Osten bzw. Westen. Ihre Gleissperrsignale sind Sp2o–Sp4o bzw. Sp2w–Sp4w.
- **Sp2w–Sp4w / Sp2o–Sp4o** Gleissperrsignale an den West- bzw. Ostenden von Gl2–Gl4. Damit hat jedes Bahnhofsgleis Gl1–Gl4 an beiden Enden ein Gleissperrsignal.
- **SpI** Industrie-Einfahrt vor W05; **SpS / SpM** Ausfahrt aus Sägewerk bzw. Schotterwerk.
- **SpDw / SpD** Einfahrt bzw. Ausfahrt der Lokstation. SpDw steht fünf Meter vor der Ausfahrt **B** und ist mit ihr kombiniert.

## Aufbau der Stellwerksleiste

Die Leiste öffnest du über **Stellwerke** in der oberen Navigation oder durch Anklicken eines Stellwerksgebäudes (weißes Schild Fw/Fo/Ai/Bw) auf der Karte. Mit den Reitern **Fw / Fo / Ai / Bw** wechselst du das Stellwerk, mit **×** schließt du die Leiste. Beim Öffnen bleiben Kamera und Zoom erhalten; ein Reiter springt auf der Karte zu seinem Stellwerk, der Knopf mit dem Fadenkreuz neben dem Stellwerksnamen springt zurück. Die Reiter sind von West nach Ost geordnet (Bkw, Bw, Fw, Fo, Ai, Bk). Automatisch gesteuerte Stellwerke – Blockstellen im Selbstblock und im Automatikbetrieb alle Stellwerke – sind blau mit Robotersymbol gekennzeichnet, ihr Schild auf der Karte blau mit ⚙.

![Stellwerksleiste Falkenried West in der Ausgangslage](images/stellwerk/01-hebelbank-fw.png)

Von links nach rechts:

1. **Kopfzeile**: Stellwerksname, Reiter, die Lampenreihe **Freimeldung** (ein Lämpchen je eigenem Block von West nach Ost; zu einem Stellwerk gehören Blöcke mit einem seiner Signale oder an einer seiner Weichen, siehe [Blöcke](#blöcke-und-gleisfreimeldung)), in Bw und Ai zusätzlich das **Streckenblockfeld**. Hat eine Fahrt eine Fahrzeugfahrstraße im Bereich dieses Stellwerks, erscheint rechts ein kompakter Eintrag mit Ziel und Auflöseknopf.
2. **Weichenhebel** (blaue Griffe) mit Lage (+/−), Zustand und kleinem Weichenbild.
3. **Signalhebel** (rote Griffe) mit Zustandstext und darunter dem aktuellen Signalbild (Hp 0, Hp 1, Hp 2, 14, 14a). Ein Klick auf das Signalbild öffnet die Signalansicht mit großer Darstellung.
4. **Fahrstraßenschalter** in zwei Reihen, beschriftet mit **Startsignal – Ziel** (z. B. A – Gl1, N – F) und ihrem Zustand.

Tooltips (Maus über das Element halten) nennen jeweils Details: belegende Fahrzeuge, benötigte Weichenlagen, Flankenschutzelemente und den Grund einer Sperre.

Im Dialog **Optionen** (Reglersymbol ganz rechts in der Kopfzeile) stellst du ein:

- den Stellwerksmodus **Manuell / Automatisch**,
- **Fahrstraße bei Hover**: Überfahren eines Fahrstraßenschalters zeigt den Weg auf der Karte,
- **Signale / Weichen bei Hover**: Überfahren eines Hebels hebt Signal bzw. Weiche samt Seilzug hervor,
- **Blockabschnitte**: farbige Blockdarstellung auf der Karte,
- **Gleisnamen** und **Auswahlrahmen**.

Diese Schalter ändern nur die Anzeige, nie die Sicherung.

## Weichen

### Lagen

Jede Weiche hat zwei Lagen:

- **+ (GRUNDSTELLUNG)**: der erste Strang der Weiche,
- **− (UMGELEGT)**: der zweite Strang.

| Weiche | + führt nach         | − führt nach     |
| ------ | -------------------- | ---------------- |
| W01    | Gl1                  | Harfe West (W02) |
| W02    | W08 (Gl3/Gl4)        | Gl2              |
| W08    | Gl4                  | Gl3              |
| W03    | W09 (Gl3/Gl4)        | Gl2              |
| W04    | Gl1                  | Harfe Ost (W03)  |
| W09    | Gl4                  | Gl3              |
| W05    | Richtung W06/Strecke | Sägewerk         |
| W06    | Strecke Lindenau     | Schotterwerk     |
| W07    | Strecke Westhafen    | Lokstation       |

W08 und W09 stehen zu Spielbeginn umgelegt (−, Gl3). Welche Lagen eine Fahrstraße braucht, zeigt der Tooltip ihres Schalters, z. B. „W01 −, W02 +, W08 +“.

### Bedienung

Ein Klick auf den Weichenhebel legt die Weiche um. Die Weichenlaterne auf der Karte und das kleine Weichenbild am Hebel folgen sofort. Alternativ lässt sich eine Weiche auf der Karte anklicken und im Inspektor mit „Weiche umstellen“ umlegen; beide Wege verwenden dieselbe Sperrprüfung.

### Verriegelung

Ein Weichenhebel zeigt **VERRIEGELT** und lässt sich nicht bedienen, solange

- eine gesperrte, laufende oder befahrene Fahrstraße über die Weiche führt (Tooltip: „Gesperrt: Fahrstraße …“),
- die Weiche als Flankenschutz für eine Fahrstraße dient („Flankenschutz für Fahrstraße …“) oder
- ein Fahrzeug im Weichenbereich steht („Weichenbereich durch Fahrzeuge belegt: …“). Diese Fahrzeugsperre gilt auch ohne Fahrstraße.

Eine Fahrstraße gibt ihre Weichen erst frei, wenn die letzte Fahrzeugkante den Weichenbereich bis hinter das Grenzzeichen verlassen hat.

## Signale und Signalbilder

Alle Signalbilder werden aus der tatsächlich gesicherten Fahrt abgeleitet. Ein Signal zeigt nur dann Fahrt, wenn eine passende Fahrstraße gesichert ist und der Signalhebel gezogen wurde. Nach Vorbeifahrt der Verbandsspitze fällt es auf Halt zurück; der Fahrweg bleibt für die nachfolgenden Wagen gesichert.

![Signalbilder im Spiel: A mit Hp 0, Hp 1 und Hp 2, Vorsignal Vv/Vn mit Halt erwarten und Fahrt erwarten, Gleissperrsignal SpW mit 14 und 14a](images/stellwerk/09-signalbilder.png)

_Von links: Hauptsignal A in Hp 0, Hp 1 und Hp 2 · Vorsignal Vv „Halt erwarten“ · Vorsignal Vn „Fahrt erwarten“ · Gleissperrsignal SpW gesperrt (14) und frei (14a)._

Die Bezeichnungen folgen der Eisenbahn-Signalordnung von 1907 (Signal 7, 8a, 8b, 9, 10, 14, 14a); zusätzlich zeigt das Spiel die vertrauten Kurzbezeichnungen Hp 0/1/2.

### Formhauptsignale (A, F, N, B, V, P, Q, P1, Q1)

| Bild                 | Bedeutung                                  | Wirkung                                                         |
| -------------------- | ------------------------------------------ | --------------------------------------------------------------- |
| **Hp 0** · Signal 7  | Halt                                       | Zugfahrten halten 10 m davor und warten mit gespeichertem Ziel. |
| **Hp 1** · Signal 8a | Fahrt frei                                 | Zugfahrt in die gesicherte Fahrstraße.                          |
| **Hp 2** · Signal 8b | Fahrt in den Abzweig (zwei Flügel gehoben) | Wie Hp 1, die Fahrstraße führt über eine umgelegte Weiche.      |

- Nur die zweiflügeligen Signale **A** und **F** zeigen Hp 2, und zwar, wenn die Fahrstraße eine Weiche ihres eigenen Stellwerks in Minuslage befährt (z. B. A – Gl4 über W01 −). Alle anderen Hauptsignale sind einflügelig und zeigen nur Hp 0 und Hp 1.
- Hauptsignale gelten **nur für Zugfahrten**. Bei Rangierfahrten bleiben sie auf Hp 0 und werden nicht beachtet.
- **P** und **Q** sind Gruppenausfahrsignale für Gl2–Gl4. Welches Gleis die Ausfahrt erhält, bestimmen die örtlichen Gleissperrsignale. Fahrwege aus dem Bahnsteiggleis Gl1 erhalten nie eine Erlaubnis von P oder Q, sondern von P1 bzw. Q1.
- Eine **Zugfahrstraße in einen belegten Block** lässt sich zwar sperren, ihr Hauptsignal bleibt aber auf Hp 0, bis der Block frei ist.

### Formvorsignale (Vn, Vv)

| Bild                                     | Bedeutung                                             |
| ---------------------------------------- | ----------------------------------------------------- |
| Signal 9 · aufrechte gelbe Scheibe       | Halt erwarten: das Hauptsignal zeigt Hp 0.            |
| Signal 10 · waagerecht geklappte Scheibe | Fahrt erwarten: das Hauptsignal zeigt Hp 1 oder Hp 2. |

Vn kündigt N an, Vv kündigt V an. Vorsignale folgen ihrem Hauptsignal automatisch, besitzen keinen Hebel, keine Fahrstraße und lösen keinen Halt aus.

### Gleissperrsignale (Sp…)

| Bild                              | Bedeutung           | Entspricht später |
| --------------------------------- | ------------------- | ----------------- |
| **14** · waagerechter Balken      | Gleis gesperrt      | Sh 0              |
| **14a** · schräg nach rechts oben | Sperrung aufgehoben | Sh 1              |

- Gleissperrsignale regeln **Rangierfahrten**. Gleissperrsignale ohne eigenes Hauptsignal (z. B. SpI, SpS) und die Gleissperrsignale der Übergabegleise (Sp2w–Sp4w, Sp2o–Sp4o) gelten **zusätzlich auch für Zugfahrten**.

### Signalstellen: Hauptsignal mit Gleissperr- und Vorsignal

Jedes Hauptsignal bildet mit seinen Gleissperrsignalen und Vorsignalen eine Signalstelle:

| Signalstelle             | Gleissperrsignal                       | Vorsignal           |
| ------------------------ | -------------------------------------- | ------------------- |
| A, F, B, P1, Q1          | SpW, SpO, SpDw, Sp1o, Sp1w (5 m davor) | –                   |
| P, Q (Gruppenausfahrt)   | Sp2o–Sp4o bzw. Sp2w–Sp4w am Gleisende  | –                   |
| N, V, Bk1/Bk2, Bkw1/Bkw2 | –                                      | Vn, Vv, Vbk…, Vbkw… |

- **Vorsignale** folgen ihrem Hauptsignal automatisch.
- **Hebelabhängigkeit:** Ein Hauptsignal lässt sich erst ziehen, wenn das Gleissperrsignal seiner Signalstelle 14a zeigt. Bei P und Q gilt das für das Gleissperrsignal des abfahrenden Gleises. Solange das Hauptsignal Fahrt zeigt, ist das Gleissperrsignal **verschlossen** und kann nicht auf Halt gestellt werden. Reihenfolge also: Gleissperrsignal ziehen → Hauptsignal ziehen; zurück: Hauptsignal → Gleissperrsignal.
- **Zugfahrten** an A, F, B, P1 und Q1 werden durch das Hauptsignal geführt; das Gleissperrsignal steht dabei durch die Abhängigkeit schon auf 14a. An P und Q braucht die Zugfahrt beide Signale.
- **Rangierfahrten** richten sich allein nach dem Gleissperrsignal; das Hauptsignal bleibt dabei auf Hp 0.

### Signalhebel

Der Text unter dem Signalhebel zeigt:

| Anzeige      | Bedeutung                                                                                                                                                                                         |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **—**        | Manuelles Stellwerk: Es gibt keine gesperrte Fahrstraße ab diesem Signal. Hebel gesperrt.                                                                                                         |
| **HALT**     | Fahrstraße vorhanden, Halt angefordert. Ein Klick fordert die Freigabe an.                                                                                                                        |
| **FREI**     | Freigabe angefordert. Ein Klick stellt das Signal wieder auf Halt (solange die Fahrt nicht begonnen hat).                                                                                         |
| **VERR.**    | Eine laufende Fahrt hat das Signal passiert oder nutzt es; der Hebel ist verriegelt.                                                                                                              |
| **VERSCHL.** | Hebelabhängigkeit der Signalstelle: Hauptsignal wartet auf sein Gleissperrsignal, oder das Gleissperrsignal ist durch das gezogene Hauptsignal verschlossen. Der Tooltip nennt das andere Signal. |
| **FLANKE**   | Das Signal gibt Flankenschutz für eine andere Fahrstraße und darf nicht auf Fahrt gestellt werden.                                                                                                |

## Halttafeln, Rangierhalttafeln und Prellböcke

Diese Gleismarker sind immer auf der Karte sichtbar.

| Marker                             | Ort                                                           | Wirkung                                                                             |
| ---------------------------------- | ------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| **Halttafel „H“**                  | Gl1 am Bahnsteig, je Richtung (Ost 360 m, West 260 m)         | Zugfahrstraßen nach Gl1 enden hier; Halt der Personenzüge.                          |
| **Rangierhalttafel Ra 10**         | Westzulauf bei V und Ostzulauf bei N, jeweils auswärts        | Rangierfahrten und Rangierfahrstraßen enden davor. Zugfahrten sind nicht betroffen. |
| **Prellbock mit Haltscheibe Sh 2** | 10 m vor dem Gleisende von Lokstation, Sägewerk, Schotterwerk | Begrenzt jede Fahrt.                                                                |

Gl2–Gl4 und die Streckengrenzen haben feste Fahrstraßenziele ohne sichtbare Tafel. Ein Ziel hinter einer Ra 10 oder einem Prellbock wird abgewiesen („…: Rangierfahrten enden vor der Tafel.“ bzw. „…: Ziel liegt hinter der Haltscheibe.“).

## Blöcke und Gleisfreimeldung

### Blockgrenzen

Das Gleisnetz ist in Blöcke geteilt:

- Blöcke enden an **Hauptsignalen** und an den **Grenzzeichen** der Weichen (rot-weiße Merkzeichen zwischen den sich trennenden Gleisen).
- Jeder **Weichenbereich** ist ein eigener Block (z. B. „W01“). Steht ein Hauptsignal höchstens 5 m hinter dem Grenzzeichen, reicht der Weichenbereich bis an dieses Signal.
- **Gl1–Gl4** sind jeweils eigene Gleisblöcke; dazu kommen Zufahrten, Harfengleise, Strecken und Anschlüsse.

### Freimeldelampen

In der Kopfzeile jedes Stellwerks zeigt ein Lämpchen je Block den Zustand:

| Farbe | Zustand    | Bedeutung                                                          |
| ----- | ---------- | ------------------------------------------------------------------ |
| grün  | frei       | weder Fahrzeug noch Fahrstraße                                     |
| gelb  | reserviert | durch eine gesperrte, laufende oder befahrene Fahrstraße gesichert |
| rot   | besetzt    | mindestens ein Fahrzeug berührt den Block                          |

Der Tooltip nennt die belegenden Verbände (z. B. „G 41204 + 2 Fahrzeuge“) und die reservierenden Fahrstraßen. Beim Überfahren wird der Block auf der Karte hervorgehoben. Ein langer Verband hält jeden Block besetzt, den er berührt, bis der letzte Wagen ihn verlassen hat.

Mit **Optionen → Blockabschnitte** erscheinen die Blöcke in denselben Farben auf der Karte; Querstriche markieren Signalstandorte.

![Blockabschnitte auf der Karte: Zufahrt und Gl1 gelb reserviert durch A/SpW – Gl1, Gl2/Gl3 rot durch abgestellte Wagen, übrige Blöcke grün](images/stellwerk/08-karte-blockabschnitte.png)

### Reservierung und Freigabe

- Eine Fahrstraße reserviert ihre Gleisabschnitte und Weichenbereiche **atomar**: entweder alles oder nichts.
- Während der Fahrt werden die geräumten Abschnitte hinter der letzten Fahrzeugkante laufend freigegeben; Weichen erst nach Räumung ihres Weichenbereichs.
- **Zugfahrstraßen** prüfen beim Erteilen der Fahrt, dass alle befahrenen Blöcke frei sind. Auch Wagen hinter dem Haltepunkt im Zielgleis machen den Block besetzt.
- **Rangierfahrstraßen** dürfen in einen besetzten Gleisblock führen und enden am Kuppelpunkt. Weichenbereiche und kreuzende Fahrstraßen bleiben auch für sie gesperrt.

## Fahrstraßen

### Fahrstraßenkatalog und Erkennung

Jedes Stellwerk zeigt dauerhaft **alle** möglichen Fahrstraßen von seinen Signalen bis zum nächsten Ziel, unabhängig von Weichenlage oder Belegung. Ziele sind

- die Halttafel bzw. das Fahrstraßenende eines Zielgleises (Gl1–Gl4, Strecke, Lokstation, Anschlüsse),
- eine Rangierhalttafel (nur Rangierfahrstraßen) oder
- 10 m vor dem ersten maßgebenden Signal eines **anderen** Stellwerks (z. B. endet N – F vor F, P1 – SpI vor SpI).

Hauptsignale haben keine Fahrstraßen in die stumpfen Anschlüsse (Lokstation, Säge, Werk); dorthin führen nur Rangierfahrstraßen.

**Ein Schalter je Fahrweg:** Haben Zug- und Rangierfahrt einer Signalstelle denselben Fahrweg, gibt es nur einen Schalter, beschriftet mit beiden Signalen, z. B. **A/SpW – Gl2**, **F/SpO – Gl1**, **Q1/Sp1w – B** oder bei der Gruppenausfahrt **Sp2o/P – SpI**. Ob daraus eine Zug- oder eine Rangierfahrt wird, entscheiden die gezogenen Signale:

- nur das Gleissperrsignal ziehen → **Rangierfahrt**, auch bis an Wagen im Zielgleis heran; das Hauptsignal bleibt Hp 0,
- Gleissperrsignal und danach Hauptsignal ziehen → **Zugfahrt**; das Hauptsignal zeigt erst Fahrt, wenn alle Blöcke frei sind.

Ziele, die nur Rangierfahrten erreichen (Lokstation, Anschlüsse, Rangierhalttafel Ra 10), behalten eigene Schalter ab dem Gleissperrsignal, z. B. **SpDw – Bw** und **SpDw – West** neben **B – Bkw2**.

Die Schalter sind wie die Weichen- und Signalhebel von West nach Ost geordnet.

Aus der **aktuellen Weichenlage** erkennt das Stellwerk, welche Fahrstraße je Signal gerade durchgehend eingestellt ist. Nur diese lässt sich sperren. Es gibt keine Auswahlfelder: Du stellst die Weichen, das Stellwerk erkennt den Weg.

### Zustände der Fahrstraßenschalter

| Zustand      | Bedeutung                                                                                                           | Klick               |
| ------------ | ------------------------------------------------------------------------------------------------------------------- | ------------------- |
| **WEICHEN**  | Weichen stehen nicht passend. Tooltip: „W01 −, W02 − umlegen“.                                                      | gesperrt            |
| **FREI**     | Weg erkannt und konfliktfrei.                                                                                       | Fahrstraße sperren  |
| **BELEGT**   | Fahrzeug im Fahrweg (nicht sperrbar) oder, bei einer Zugfahrstraße, ein besetzter Zielblock (sperrbar mit Hinweis). | je nach Fall        |
| **KONFLIKT** | Eine andere Fahrstraße belegt Abschnitte oder Weichen dieses Wegs.                                                  | gesperrt            |
| **SIGNAL**   | Ein Signal im Weg steht auf angefordertem Halt.                                                                     | gesperrt            |
| **FLANKE**   | Der Flankenschutz ist nicht herstellbar.                                                                            | gesperrt            |
| **GESPERRT** | Fahrstraße verriegelt (vorbereitet).                                                                                | Fahrstraße auflösen |
| **IN FAHRT** | Eine Fahrt hat den Weg übernommen.                                                                                  | gesperrt            |
| **BEFAHREN** | Manuelles Stellwerk: Die Fahrt ist durch; Weg bleibt bis zur Auflösung verriegelt.                                  | Fahrstraße auflösen |

Steht in Gl2 ein Wagen, meldet **A/SpW – Gl2** BELEGT, lässt sich aber mit Hinweis sperren: Eine Rangierfahrt über SpW darf bis an den Wagen heranfahren, A bleibt bis zur Räumung auf Halt.

### Sperren

Ein Klick auf einen erkannten Schalter (**FREI**, ggf. **BELEGT** mit Hinweis) verriegelt die Fahrstraße. Dabei

- berechnet das Stellwerk den Weg neu und prüft ihn vollständig; **es stellt dabei keine Weiche um**,
- werden Abschnitte, Weichen und Flankenschutz atomar gesichert; die Weichenhebel zeigen VERRIEGELT, die Blocklampen gelb,
- bleibt das Startsignal **auf Halt**. Erst jetzt wird sein Hebel bedienbar.

![Fahrstraße A/SpW – Gl2 trotz Wagen im Gleis gesperrt, nur SpW freigegeben (14a), A bleibt Hp 0, W01/W02 verriegelt, Sp2w/Q – SpDw im KONFLIKT](images/stellwerk/04-fahrstrasse-gesperrt.png)

Eine gesperrte Fahrstraße schützt wie eine laufende Fahrt gegen alle anderen Fahrten, auch ohne Fahrauftrag. Eine spätere Fahrt in passender Betriebsart und Richtung übernimmt sie automatisch und prüft dabei den Weg erneut. Schlägt die Übernahme fehl, bleibt die Vorbereitung bestehen.

Hat sich die Weichenlage zwischen Anzeige und Klick geändert, wird der Klick ohne Änderung abgewiesen („Weichenlage geändert. Angezeigte Fahrstraße erneut prüfen.“).

### Signal freigeben

Erst das Gleissperrsignal der Signalstelle, bei Zugfahrten danach das Hauptsignal ziehen. Das Signal zeigt Fahrt, sobald die Fahrstraße gesichert und für Zugfahrten der Fahrweg frei ist. Eine wartende Lok fährt nun selbstständig weiter. Kommt ein Zug gerade auf das Signal zu, verlängert er seine Fahrt ohne anzuhalten.

### Auflösen

- **GESPERRT** (noch nicht befahren): Klick auf den Schalter löst die Fahrstraße auf, Weichen werden frei.
- **BEFAHREN** (manuelles Stellwerk): Nach der Durchfahrt fällt das Signal auf Halt, die Fahrstraße bleibt aber mit allen Weichen-, Abschnitts- und Flankensperren bestehen. Nur der durchgefahrene Verband darf darin weiterfahren. Klick auf den Schalter löst sie auf.
- **Fahrzeugfahrstraße** (Eintrag in der Kopfzeile bzw. „Fahrstraße … auflösen“ am Fahrzeug): Im Stand jederzeit; während der Fahrt erst, wenn der letzte Wagen alle Weichen- und Kreuzungsbereiche geräumt hat. Der Restfahrweg bis zum Halt bleibt dann weiterhin geschützt.
- Am Ziel oder Kuppelhalt beendet ein Fahrauftrag sich selbst und gibt seine Fahrzeugreservierung frei. Im Automatikbetrieb verschwindet damit auch die übernommene Vorbereitung.

![Nach der Rangierfahrt: A/SpW – Gl2 bleibt BEFAHREN, SpW ist wieder auf 14, Weichen bleiben verriegelt](images/stellwerk/05-befahren.png)

## Flankenschutz und Zustimmung

Eine Fahrstraße sichert nicht nur ihren eigenen Weg, sondern auch die **Flanken** jeder Weiche, die sie befährt. Für den nicht befahrenen Strang einer Weiche verfolgt das Stellwerk den Weg von der Weiche weg (bis 300 m). Als Schutz dient das erste gefundene Element:

- **Schutzsignal**: das nächste zur Weiche zeigende Gleissperrsignal, das Zug- und Rangierfahrten regelt, muss **Halt** zeigen, oder
- **Schutzweiche**: eine von einem ihrer Zweige erreichte Weiche muss in der **abweisenden Lage** stehen.

Beispiele aus dem aktuellen Netz:

| Fahrstraße                 | Flankenschutz             |
| -------------------------- | ------------------------- |
| A/SpW – Gl1                | Sp2w, Sp3w, Sp4w auf Halt |
| A/SpW – Gl4                | Sp2w und Sp3w auf Halt    |
| F/SpO – Gl1, P1/Sp1o – SpI | Sp2o, Sp3o, Sp4o auf Halt |
| N – F, SpI – Strecke       | SpM und SpS auf Halt      |
| B – Bkw2, V – A            | SpD auf Halt              |

Der Tooltip jedes Fahrstraßenschalters listet die Schutzelemente, z. B. „Flankenschutz: Sp2w Halt, Sp3w Halt, Sp4w Halt“.

Flankenschutzelemente gehören zur Fahrstraße:

- Sie werden **beim Sperren mitgeprüft**. Im manuellen Stellwerk wird eine Fahrstraße mit fehlendem Schutz abgewiesen, ohne dass sich etwas ändert, z. B. „Flankenschutz: W08 in Lage + stellen“; der Schalter zeigt **FLANKE**. Im Automatikbetrieb stellt das Stellwerk Schutzweichen selbst und nimmt die Stellung bei einer Ablehnung zurück.
- Ein Flankenschutz gebendes Signal lässt sich **nicht auf Fahrt stellen**: Sein Hebel zeigt **FLANKE**, der Tooltip nennt die Fahrstraße („Flankenschutz für Fahrstraße V-A (Signal A → …)“). Schutzweichen zeigen am Hebel „Flankenschutz für Fahrstraße …“.
- Sie werden **zusammen mit der geschützten Weiche** freigegeben, sobald der Zug diese geräumt hat. Bei einer befahrenen Fahrstraße im manuellen Stellwerk bleiben sie bis zur Auflösung bestehen.
- Widersprüchliche Ansprüche anderer Fahrstraßen werden in beiden Richtungen abgewiesen.

![Fahrstraße A/SpW – Gl1 gesperrt, erst SpW, dann A freigegeben: SpW ist VERSCHL., Sp2w, Sp3w, Sp4w zeigen FLANKE](images/stellwerk/07-flankenschutz.png)

**Zustimmung**: Liegt ein Schutzelement in einem anderen Stellwerk, wird es mit „(Zustimmung Fw)“ usw. gekennzeichnet. Diese Zustimmung gilt als erteilt, solange keine andere Fahrstraße widerspricht. Im heutigen Netz liegen alle Flankenschutzelemente im eigenen Stellwerk der Fahrstraße; der Fall kommt also derzeit nicht vor. Eine eigene Bedienhandlung für die Zustimmung ist **geplant**, aber noch nicht vorhanden.

## Streckenblock Westhafen und Lindenau

Die Strecke nach **Westhafen** (Stellwerk **Bw**) und die nach **Lindenau** (Stellwerk **Ai**) haben je einen Streckenblock. Sein Feld steht vorne in der Freimeldezeile:

![Stellwerk Bw mit Streckenblockfeld „⇢ Westhafen“ nach Sperren der Ausfahrt B – Bkw2; B ist VERSCHL., bis SpDw gezogen ist](images/stellwerk/02-hebelbank-bw-streckenblock.png)

- **Pfeil**: ⇠ Erlaubnis für die Einfahrt aus dem Nachbarbahnhof, ⇢ Erlaubnis für die Ausfahrt dorthin.
- **Lampe**: grün frei, gelb vorgeblockt (Fahrstraße auf die Strecke), rot besetzt oder Rückblock ausstehend.
- **⇄**: fragt beim Nachbarbahnhof die Gegenrichtung an. Nur bei freier Strecke bedienbar.
- **Uhr**: Restzeit bis zum Rückblock.

Regeln:

- Fahrstraßen und Fahrten auf die Strecke holen die passende Erlaubnis automatisch ein. Der Nachbarbahnhof stimmt zu, wenn die Strecke frei ist.
- **Zugmeldung**: Für jede Zugfahrt hinaus bietet Falkenried den Zug an, und der Nachbar nimmt ihn nur an, wenn er ein Gleis frei hat (Westhafen 3, Lindenau 2). Ab der Annahme hält er das Gleis frei; nach der Rückmeldung bleibt der Zug dort 8 (Westhafen) bzw. 10 Betriebsminuten (Lindenau). Sind alle Gleise belegt, lässt sich keine Ausfahrstraße auf die Strecke stellen, und der Zug wartet mit Angabe, wann das nächste Gleis frei wird. Das Streckenblockfeld zeigt die Belegung im Tooltip.
- Gegenfahrten erhalten nie gleichzeitig eine Erlaubnis.
- Verlässt ein Zug die Grenze, bleibt der Block besetzt, bis nach **3 Betriebsminuten** der **Rückblock** des Nachbarbahnhofs eintrifft. Bis dahin warten Folge- und Gegenfahrten.
- Einfahrende Besuchszüge geben den Block frei, sobald ihr letzter Wagen ihn verlassen hat.

### Blockstellen Lindenau (Bk) und Westhafen (Bkw)

Auf der Strecke nach Lindenau steht bei 400 m der Zufahrt Ost die **Blockstelle Bk** mit den Blocksignalen **Bk1** (Einfahrt) und **Bk2** (Ausfahrt). Die Vorsignale **Vbk1** (650 m) und **Vbk2** (150 m) stehen 250 m davor und kündigen ihr Bild an. Die Blocksignale teilen die Strecke in zwei Raumabschnitte; Erlaubnis und Rückblock gelten weiter für die ganze Strecke. Die Strecke nach Westhafen ist ebenso 810 m lang und hat bei 400 m die **Blockstelle Bkw** mit **Bkw1** (Einfahrt), **Bkw2** (Ausfahrt) und den Vorsignalen **Vbkw1** (650 m) und **Vbkw2** (150 m). Ein Streckendienst fährt nur ein, wenn die Erlaubnis bereits in Einfahrtrichtung zeigt oder auf der Strecke in Gegenrichtung weder ein Zug noch eine Fahrstraße liegt.

- **Selbstblock** (Standard): Das Blocksignal zeigt Fahrt, wenn der Abschnitt dahinter frei ist, keine fremde Fahrstraße ihn beansprucht, die Erlaubnis in seine Richtung zeigt und kein Rückblock aussteht. Hinter der Zugspitze fällt es auf Halt und gibt erst nach vollständiger Räumung wieder frei. Die Signalhebel sind gesperrt (SELBST).
- **Von Hand**: Schalter im Blockstellenfeld der Kopfzeile. Das Signal zeigt nur Fahrt, wenn zusätzlich sein Hebel umgelegt ist. Umschalten ist nicht möglich, solange eine Fahrt bereits die Fahrterlaubnis über ein Blocksignal hat.
- Die Lämpchen im Blockstellenfeld zeigen das Signalbild; der Tooltip nennt den Wartegrund.

## Zugfahrt und Rangierfahrt

Die Betriebsart wählst du am Fahrzeug mit **Rangierfahrt / Zugfahrt**. Sie ist nur ohne Fahrstraße änderbar und gilt für den ganzen Verband. Die Loklaternen zeigen sie an: zwei Lichter vorn bei Zugfahrt, je eines an beiden Lokenden beim Rangieren.

|                                      | Zugfahrt                                                                                                                              | Rangierfahrt                                                                                                   |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Maßgebende Signale                   | Hauptsignale und Gleissperrsignale ohne eigenes Hauptsignal (z. B. SpI, Sp2w); SpW, SpO, SpDw, Sp1o, Sp1w zählen über ihr Hauptsignal | nur Gleissperrsignale; Hauptsignale bleiben Hp 0                                                               |
| Fahrweg                              | alle Blöcke frei                                                                                                                      | darf in besetzte Gleise bis an die Wagen                                                                       |
| Ziel                                 | nie auf einen Kuppelhalt verkürzt                                                                                                     | endet 1 m vor dem ersten Fahrzeug (Kuppelhalt)                                                                 |
| Lokstation, Anschlüsse, Ausziehgleis | nicht erlaubt                                                                                                                         | erlaubt                                                                                                        |
| Ra 10                                | ohne Wirkung                                                                                                                          | Fahrt endet davor                                                                                              |
| Übernahme Vorbereitung               | Zugfahrstraßen; an P/Q die Fahrstraße ab dem Gleissperrsignal des Gleises                                                             | Rangierfahrstraßen; außerdem gemeinsame Schalter wie A/SpW über das Gleissperrsignal (Hauptsignal bleibt Hp 0) |

### Rangieren in besetzte Gleise zum Kuppeln

Eine Rangierfahrstraße darf in ein Gleis führen, in dem Wagen stehen. Die Lok fährt bis 1 m vor den ersten Wagen, meldet **„Halt vor belegtem Gleis“** und „Kuppeln ist jetzt möglich“. Danach kuppelst du mit **Ankuppeln**. Mehrere getrennte Verbände in einem Gleis sind möglich. Weichenbereiche bleiben für Rangierfahrten trotzdem gesperrt, solange dort Fahrzeuge stehen.

Eine **Zugfahrt** in dasselbe Gleis wird abgewiesen („Zugfahrstraße benötigt einen freien Fahrweg. Zum Heranfahren an Wagen Rangierfahrt wählen.“). Die Zugfahrstraße lässt sich zwar vorbereitend sperren (Status BELEGT, Hinweis in Meldung und Log), ihr Hauptsignal bleibt aber auf Halt, bis der Block frei ist.

## Manueller und automatischer Stellwerksbetrieb

Der Modus gilt für das ganze Spiel und wird gespeichert. Wechseln lässt er sich nur, wenn keine Fahrstraße besteht („Vor dem Wechsel alle Fahrstraßen auflösen.“). Ein neues Spiel startet manuell.

**Manuell**

- Du stellst Weichen, sperrst Fahrstraßen und ziehst Signalhebel.
- Ein Signalhebel ist erst nach Sperren einer Fahrstraße ab diesem Signal bedienbar.
- Fahraufträge warten vor dem nächsten Halt zeigenden Signal oder auf einen passenden Fahrweg („Wartet auf passenden Fahrweg · Weichen stellen oder Fahrstraße vorbereiten.“).
- Übernommene Fahrstraßen bleiben nach der Fahrt **BEFAHREN**, bis du sie auflöst.

**Automatisch**

- Ein Fahrauftrag stellt die benötigten Weichen (einschließlich Schutzweichen) selbst, reserviert den Weg und fährt. Schlägt die Reservierung fehl, werden die Weichen zurückgestellt.
- Vorbereitete Fahrstraßen verschwinden mit der Übernahme durch eine Fahrt.

In beiden Modi fahren G 8.1 und T 11 mit denselben Prüfungen wie deine T 3; im manuellen Modus stellst du auch für sie Weichen, Fahrstraßen und Signale.

## Schritt für Schritt

Alle Beispiele gehen von einem neuen Spiel im manuellen Stellwerk aus. Die T 3 steht auf der westlichen Zufahrt vor A/SpW, Wagen stehen auf Gl2 und Gl3. Mit **8×** in der Zeitleiste läuft es schneller.

### Beispiel 1: Zugfahrt von der Westzufahrt an den Bahnsteig Gl1

1. **Fahrzeuge → T 3** wählen und **Zugfahrt** einstellen.
2. **Fahrziel setzen** und auf der Karte auf Gl1 am Bahnsteig klicken. Die Lok meldet „Wartet vor Signal A“.
3. **Stellwerke → Fw**. W01 steht bereits auf **+** (Gl1). Der Schalter **A/SpW – Gl1** zeigt FREI.
4. **A/SpW – Gl1** anklicken: Status GESPERRT, W01 VERRIEGELT, Sp2w–Sp4w zeigen FLANKE, SpW zeigt HALT, A zeigt VERSCHL.
5. Signalhebel **SpW** ziehen (14a), danach Signalhebel **A** (Hp 1). SpW ist jetzt verschlossen, bis A wieder auf Halt steht.
6. Die T 3 fährt selbstständig bis zur Halttafel am Bahnsteig und meldet „Ziel erreicht“. A und SpW fallen nach der Vorbeifahrt auf Halt.
7. Der Schalter zeigt **BEFAHREN**. Nach dem Halt **A/SpW – Gl1** anklicken, um die Fahrstraße aufzulösen; W01 und die Flankensignale werden frei.

Eine Einfahrt von Osten funktioniert entsprechend, aber über zwei Stellwerke: Ai sperrt **N – F** und zieht N (Vn zeigt dann „Fahrt erwarten“), Fo stellt die Weichen (für Gl4: W04 −, W09 +), sperrt z. B. **F/SpO – Gl1** oder **F/SpO – Gl4** und zieht erst SpO, dann F. Ai kann den Zulauf bis vor F schon freigeben, bevor Fo fertig ist; der Zug wartet dann vor F.

### Beispiel 2: Rangierfahrt mit Kuppeln auf Gl2

1. T 3 auf **Rangierfahrt** stellen (Standard).
2. **Stellwerke → Fw**: Hebel **W01** und **W02** umlegen. **A/SpW – Gl2** zeigt BELEGT, weil Wagen im Gleis stehen.
3. **A/SpW – Gl2** trotzdem sperren und nur Signalhebel **SpW** ziehen (14a); A bleibt Hp 0.
4. **Fahrzeuge → T 3 → Fahrziel setzen** und auf Gl2 hinter die Wagen klicken.
5. Die Lok fährt bis 1 m vor den ersten Wagen und meldet „Halt vor belegtem Gleis“.

   ![Kuppelhalt: Fahrauftrag meldet „Halt vor belegtem Gleis“, Ankuppeln ist verfügbar](images/stellwerk/06-kuppelhalt.png)

6. **Ankuppeln**. Der Verband zählt nun Lok und Wagen; alle Fahrzeug-IDs bleiben erhalten.
7. In Fw zeigt **A/SpW – Gl2** BEFAHREN. Zum Herausziehen zuerst diese Fahrstraße auflösen, mit **Richtung wechseln** die Fahrtrichtung umkehren und dann eine neue Fahrt mit passender Fahrstraße einstellen.

### Beispiel 3: Blockierte Fahrstraße behandeln

Nach Beispiel 2 sollen Wagen über A nach Gl1 gebracht werden, aber **A/SpW – Gl1** zeigt **KONFLIKT** bzw. **WEICHEN**.

1. Maus über den Schalter halten. Der Tooltip nennt den Grund, z. B. „Fahrstraßenkonflikt mit …“ oder „Weichenlage nicht eingestellt: W01 + umlegen“.
2. Die Freimeldelampen zeigen, welcher Block reserviert (gelb) oder besetzt (rot) ist; beim Überfahren wird er auf der Karte markiert.
3. Gehört die Sperre zu einer **befahrenen** Fahrstraße (hier A/SpW – Gl2, BEFAHREN), diese durch Anklicken auflösen. W01 und W02 werden frei, sofern kein Fahrzeug im Weichenbereich steht.
4. Ist ein **Weichenhebel** VERRIEGELT wegen „Weichenbereich durch Fahrzeuge belegt“, muss der Verband den Weichenbereich zuerst räumen (bis hinter das Grenzzeichen).
5. Zeigt der Schalter **FLANKE**, das genannte Schutzsignal auf Halt legen bzw. die genannte Schutzweiche umlegen. Ein Signal, das selbst FLANKE zeigt, gehört zu einer anderen Fahrstraße; diese zuerst auflösen.
6. Zeigt der Schalter **BELEGT** wegen Wagen im Zielgleis, entweder warten, bis das Gleis frei ist, oder auf **Rangierfahrt** wechseln, sperren und nur das Gleissperrsignal (z. B. SpW bei A) ziehen; die Lok fährt dann bis an das Hindernis.
7. Weichen passend umlegen, bis der Schalter **FREI** zeigt, dann sperren und Signal ziehen.

## Typische Fehler und ihre Behebung

| Meldung / Anzeige                                                                            | Ursache                                                                 | Behebung                                                  |
| -------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- | --------------------------------------------------------- |
| Signalhebel zeigt „—“, „Zuerst den eingestellten Fahrweg als Fahrstraße sperren.“            | Manuelles Stellwerk ohne gesperrte Fahrstraße ab dem Signal             | Weichen stellen, Fahrstraßenschalter sperren              |
| Hauptsignalhebel zeigt „VERSCHL.“                                                            | Gleissperrsignal der Signalstelle steht noch auf 14                     | zuerst das Gleissperrsignal ziehen                        |
| Gleissperrsignalhebel zeigt „VERSCHL.“                                                       | Hauptsignal der Signalstelle zeigt Fahrt                                | zuerst das Hauptsignal auf Halt stellen                   |
| Schalter WEICHEN, „Weichenlage nicht eingestellt: … umlegen“                                 | Weichen falsch                                                          | genannte Weichen umlegen                                  |
| „W01 gesperrt: Fahrstraße …“                                                                 | Weiche gehört zu einer gesperrten, laufenden oder befahrenen Fahrstraße | diese Fahrstraße auflösen                                 |
| „Weichenbereich durch Fahrzeuge belegt: …“                                                   | Fahrzeug steht im Weichenbereich                                        | Fahrzeug wegfahren                                        |
| KONFLIKT, „Fahrstraßenkonflikt mit …“                                                        | Andere Fahrstraße nutzt Abschnitte/Weichen                              | andere Fahrstraße auflösen (oft eine BEFAHREN-Fahrstraße) |
| FLANKE, „Flankenschutz: W08 in Lage + stellen“                                               | Flankenschutz nicht herstellbar                                         | Schutzweiche umlegen bzw. Schutzsignal auf Halt           |
| Signalhebel FLANKE                                                                           | Signal schützt eine andere Fahrstraße                                   | jene Fahrstraße erst auflösen                             |
| BELEGT, „Gleis … ist belegt durch …“                                                         | Fahrzeug im Fahrweg                                                     | Fahrzeug wegfahren oder Rangierfahrt bis an das Hindernis |
| „Zugfahrstraße benötigt einen freien Fahrweg. Zum Heranfahren an Wagen Rangierfahrt wählen.“ | Zugfahrt in ein besetztes Gleis                                         | Betriebsart Rangierfahrt                                  |
| „Lokstation, Ausziehgleis und Anschlüsse nur als Rangierfahrt befahren.“                     | Zugfahrt in einen Rangierbereich                                        | Betriebsart Rangierfahrt                                  |
| „…: Rangierfahrten enden vor der Tafel.“                                                     | Ziel hinter einer Ra 10                                                 | Ziel vor die Tafel legen oder Zugfahrt                    |
| „Letzter Wagen muss alle Weichenbereiche räumen.“                                            | Auflösen während der Fahrt zu früh                                      | warten, bis die Weichen geräumt sind                      |
| „Vor dem Wechsel alle Fahrstraßen auflösen.“                                                 | Moduswechsel mit bestehenden Fahrstraßen                                | alle Fahrstraßen auflösen                                 |
| „Diese Fahrstraße ist bereits gesperrt.“                                                     | Ab dem Signal besteht schon eine Fahrstraße                             | bestehende nutzen oder auflösen                           |
| „Weichenlage geändert. Angezeigte Fahrstraße erneut prüfen.“                                 | Weiche zwischen Anzeige und Klick umgestellt                            | Schalter erneut prüfen                                    |
| „Strecke …: Rückblock von … steht noch aus“                                                  | Vorheriger Zug noch auf der Strecke                                     | Rückblock abwarten (Uhr im Streckenblockfeld)             |
| „Strecke …: besetzt durch …; Erlaubnis kann nicht wechseln.“                                 | Gegenrichtung angefragt, Strecke besetzt                                | Räumung abwarten                                          |
| „Strecke …: Fahrstraße … zuerst auflösen.“                                                   | ⇄ bei vorgeblockter Strecke                                             | Fahrstraße auf die Strecke auflösen                       |
| Zug fährt nach Durchfahrt nicht weiter, Schalter BEFAHREN                                    | Befahrene Fahrstraße erteilt keine neue Erlaubnis                       | auflösen und neue Fahrstraße sperren                      |

## Grenzen und geplante Erweiterungen

Bewusste Vereinfachungen und noch offene Punkte (Hintergründe in [HISTORICAL_REFERENCE.md](HISTORICAL_REFERENCE.md)):

- Gleisfreimeldelampen und blockbasierte Freiprüfung ersetzen die Beobachtung durch den Wärter; historische Stellwerke um 1920 hatten das nicht.
- **Geplant**: Ablehnung der Streckenerlaubnis durch den Nachbarbahnhof; eigene Bedienhandlung für die Zustimmung eines anderen Stellwerks.
- **Geplant**: Mehrzug-Disposition (#4); Besuchszüge fahren bis dahin nacheinander.
- Nicht nachgebildet: Blockfelder und ihre elektrische Abhängigkeit, mechanisches Verschlussregister, durchgehende Vorsignalketten (F besitzt kein Vorsignal), dreibegriffige Vorsignale.
- Halttafel, Ra 10 und Sh 2 lehnen sich an spätere Signalformen an und sind eine Spielvereinfachung.
