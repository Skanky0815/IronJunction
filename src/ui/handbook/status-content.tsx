import type { ReactNode } from 'react';

export type StatusTopic = { title: string; items: ReactNode[] };

export const STATUS_INTRO =
  'Rail & Freight ist ein Vertical Slice: ein preußischer Rangierbahnhof um 1920 mit vollständigem Betriebsablauf, Kassenbuch und Fahrzeugkauf, aber noch ohne Gleisbau. Dieses Kapitel beschreibt, was im Spiel heute vorhanden ist und welche Grenzen bewusst gesetzt sind.';

export const STATUS: StatusTopic[] = [
  {
    title: 'Anlage',
    items: [
      <>
        <b>Falkenried</b> mit Durchfahrt und Bahnsteig (Gleis 1), drei
        Übergabegleisen mit Gleisharfen in maßstäblichen Abständen, zehn Weichen
        (eine davon als Handweiche im Bw), Sägewerk, Schotterwerk und Lokstation
        mit Schuppen, Kohle-Nachfüllgleis, Wasserkran und Reparatur.
      </>,
      'Modulares Backstein-Empfangsgebäude, niedriger Bahnsteig mit Bänken, Wärterhaus und Mastlaternen; eigene, historisch inspirierte Gestaltung.',
      'Wasserkran und Bekohlung vor dem Schuppen: Klick mit gewählter Lok fährt sie passgenau an und versorgt sie. Der 20-t-Bansen startet mit 8 t und wird mit Kohlewagen nachgefüllt.',
      <>
        Strecken nach <b>Westhafen</b> und <b>Lindenau</b> mit Streckenblock,
        Blockstellen und Vorsignalen; die Nachbarbahnhöfe nehmen Züge nur mit
        freiem Gleis an.
      </>,
      'Mischwälder, Baumgruppen, Sand-, Kies- und Kohlestaubflächen als reine Kulisse.',
      'Ein- und zweiflügelige Hauptsignale, Formsperrsignale mit beweglicher Blende, Halttafeln und Rangierhalttafeln im gemeinsamen Bauteilstil von Spiel und Testgleis. Länderbahn-Prellböcke besitzen geschwungene Schienenrahmen, eingerollte Abstützungen und eine hölzerne Pufferbohle mit Haltscheibe; hinter den Stützen bleiben gut zwei Meter Gleis. Im Testgleis sind sie auch ohne Haltscheibe verfügbar.',
      'Maßstäbliche Weichenlaternen mit drehendem Kasten: senkrechter Balken für gerade, Pfeil oder weiße Scheibe für den Abzweig. Die Handweiche im Bw hat einen Handstellbock mit beweglichem Gegengewicht und lässt sich direkt am Hebel anklicken; Belegung und Fahrstraßensperren werden dabei geprüft.',
    ],
  },
  {
    title: 'Fahrzeuge',
    items: [
      'Katalog aller preußischen Lok- und Wagenbauarten 1880–1920; sieben Lokbauarten (T 3, T 9.3, T 11, G 7.1, G 8.1, G 10, P 8) und 25 Wagenbauarten sind einsetzbar.',
      'Kohle- und Wasservorrat, Wagen mit und ohne Bremserhaus, Anstrich und Alterung, Längen und Massen nach Vorbild.',
      'Fahrphysik nach Zugmasse und Ladung mit vorausschauendem Bremsen und Geschwindigkeitsgrenzen.',
      'Kuppeln Puffer an Puffer und Trennen an gewählter Stelle, auch per Klick auf die Kupplung.',
    ],
  },
  {
    title: 'Fahren und Rangieren',
    items: [
      'Fahrziel wählen genügt: Die Lok stellt den Fahrweg, wechselt selbst die Richtung, wartet vor Halt zeigenden Signalen und fährt nach der Freigabe weiter.',
      'Zug- und Rangierfahrten mit eigenen Regeln; Rangierfahrten dürfen bis an Wagen heranfahren.',
      'Wagenarbeit an den Ladestellen, Lokdienst, Wartung und Verschleiß.',
      'Rangieraufträge als bearbeitbare Kette aus Ankuppeln, Fahren und Abstellen, auch per Klick auf der Karte zusammengestellt.',
    ],
  },
  {
    title: 'Stellwerke und Signale',
    items: [
      'Vier örtliche Hebelstellwerke (Fw, Fo, Ai, Bw) und zwei Blockstellen, wahlweise manuell oder automatisch.',
      'Haupt-, Gleissperr-, Vor- und Blocksignale mit Hebelabhängigkeiten, Fahrstraßen, Flankenschutz und Zustimmung.',
      'Vorsignale folgen ihrem Hauptsignal automatisch mit beweglicher gelber Scheibe und Farbblenden.',
      'Gleisfreimeldung je Stellwerk, Streckenblock mit Erlaubnis und Rückblock, konkrete Wartegründe.',
    ],
  },
  {
    title: 'Verkehr und Fahrplan',
    items: [
      'Fester Fahrplan mit Personen-, Schnell- und Durchgangsgüterzug, Militärsonderzügen und Übergabe auf Anforderung.',
      'Zugnummern nach Reichsbahnregel, Rangfolge, Überholungen und Postaustausch.',
      'Zugmeldebuch mit Soll- und Ist-Zeiten, Verspätung, Vorlassen und Stempel.',
    ],
  },
  {
    title: 'Waren und Kasse',
    items: [
      'Betriebe mit Lagern, Arbeits- und Verladezeiten; Bedarfe, Transporte und Wagenaufträge entstehen von selbst.',
      'Kassenbuch mit Diagramm, Einnahmen aus Fracht und gestempelten Zugleistungen, Ausgaben für Wasser, Reparatur, Kohle und Unterhalt.',
      'Loks und Güterwagen kaufen; Lieferung mit der nächsten Übergabe. Wartung nach Fahrstunden, Kilometern oder Zustand, zwei Werkstattplätze.',
    ],
  },
  {
    title: 'Bedienung',
    items: [
      'Zoom und Verschieben begrenzt auf die Anlage, Kamera folgt einem gewählten Fahrzeug, abschaltbare Zielmarkierung.',
      'Beschriftungen bei gedrückter Shift-Taste, Tastatursteuerung mit änderbarer Belegung, Speichern im Browser.',
      'Handbuch mit frontalen Signal-, Gleismarker- und Weichenlaternenbildern aus derselben Grafik wie die Karte.',
    ],
  },
  {
    title: 'Bewusste Grenzen',
    items: [
      'Kein Gleiseditor, keine Doppelkreuzungsweichen, keine Übergangsbögen oder Überhöhung.',
      'Keine Personalkosten, kein Verkauf von Fahrzeugen und keine Wagenwartung; Preise sind Spielwerte.',
      'Keine automatische Rangierplanung; Rangierketten setzen die Lok nicht selbst um.',
      'Keine durchgängigen Vorsignalketten und kein vollständiges mechanisches Verschlussregister.',
      'Fahrzeuge und Signale sind stilisiert; Dampf, Haftung und Bremsleitung sind vereinfacht.',
      'Nachbarbahnhöfe sind nur virtuell angebunden; es gibt noch keine zweite spielbare Szene.',
      'Spielstände älterer Versionen werden nicht übernommen.',
    ],
  },
];
