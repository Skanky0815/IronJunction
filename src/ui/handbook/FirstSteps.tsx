import { GitBranch, MousePointer2, Navigation } from 'lucide-react';

function Steps() {
  return (
    <div className="help-steps">
      <div>
        <MousePointer2 />
        <b>Auswählen</b>
        <p>Klicke auf Fahrzeuge, Signale, Stellwerke oder Weichensymbole.</p>
      </div>
      <div>
        <GitBranch />
        <b>Fahrweg stellen</b>
        <p>
          W01 führt in die Gleisharfe, W02 zur Wagengruppe auf Gleis 2. Stelle
          beide Weichen im Stellwerk Falkenried West.
        </p>
      </div>
      <div>
        <Navigation />
        <b>Fahren & kuppeln</b>
        <p>
          Wähle die Lok und setze das Ziel hinter die Wagen. Nach dem Halt
          kannst du ankuppeln.
        </p>
      </div>
    </div>
  );
}

export function FirstSteps() {
  return (
    <>
      <h2>Willkommen in Falkenried.</h2>
      <p>
        Falkenried ist dein kleiner Rangierbahnhof. Hier zählt jeder einzelne
        Wagen: Die Simulation bewegt jedes Fahrzeug auf dem tatsächlichen
        Gleisnetz.
      </p>
      <Steps />
      <p className="subtle">
        Karte mit gedrückter Maustaste verschieben, mit dem Mausrad zoomen. Mit
        „Richtung wechseln“ wird aus Schieben ein Ziehen. Ein lokaler Spielstand
        bleibt nach dem Schließen des Browsers erhalten. Ansicht,
        Stellwerksbedienung und Tastenbelegung stellst du unter „Optionen“ ein.
      </p>
    </>
  );
}
