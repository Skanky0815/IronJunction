import type { ReactNode } from 'react';

function StartList() {
  return (
    <ol>
      <li>
        Das Spiel startet pausiert; oben rechts setzt du die Simulation fort.
        Wähle die T 3 auf der Karte oder mit der Taste N aus: Rechts im
        Inspektor siehst du ihren Zustand und den Fahrauftrag. Fahrzeuge,
        Signale, Weichen und Stellwerke wählst du direkt auf der Karte aus.
      </li>
      <li>
        <b>Stellwerke</b> öffnet die Hebelbank: Weichen stellen, Fahrstraße
        sperren, erst das Gleissperrsignal, für Zugfahrten danach das
        Hauptsignal ziehen. Unter <b>Optionen → Stellwerk</b> lässt sich auf
        automatischen Betrieb umschalten.
      </li>
      <li>
        Im Inspektor <b>Fahrziel setzen</b> und das Zielgleis auf der Karte
        anklicken. Die Lok fährt los, sobald Fahrweg und Signal frei sind.
      </li>
      <li>
        <b>Fahrplan</b> fordert Übergabe- und Personenzüge an, <b>Aufträge</b>{' '}
        zeigt Ladearbeiten für Säge- und Schotterwerk.
      </li>
      <li>
        <b>Optionen</b> (rechts oben) speichert und lädt den Spielstand und
        enthält Ansicht und Tastenbelegung.
      </li>
    </ol>
  );
}

export function FirstSteps({ children }: { children?: ReactNode }) {
  return (
    <>
      <h2>Willkommen in Falkenried.</h2>
      <p>
        Falkenried ist ein kleiner preußischer Rangierbahnhof um 1920. Du
        übernimmst die Rangierlok T 3, stellst Wagen zu, bedienst die Stellwerke
        und fertigst Übergabe- und Personenzüge ab. Jeder Wagen bewegt sich
        einzeln auf dem echten Gleisnetz.
      </p>
      {children}
      <h3>So startest du</h3>
      <StartList />
      <p className="subtle">
        Karte mit gedrückter Maustaste verschieben, mit dem Mausrad zoomen, mit
        gedrückter rechter Maustaste drehen und neigen. Dieses Handbuch öffnest
        du jederzeit über das Buchsymbol rechts oben.
      </p>
    </>
  );
}
