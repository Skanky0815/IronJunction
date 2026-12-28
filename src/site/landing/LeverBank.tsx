import { useState } from 'react';
import { LockKeyhole } from 'lucide-react';
import { TurnoutDiagram } from '../../ui/TurnoutDiagram';
import { FrontSignalArtwork } from '../../ui/handbook/FrontSignalArtwork';
import { MechanicalLeverGraphic } from '../../ui/MechanicalLeverGraphic';
import {
  BlockPreview,
  type ControlsProps,
  type Position,
} from './BlockPreview';
import './lever-bank.css';

function Lever({ label, reversed }: { label: string; reversed: boolean }) {
  return (
    <MechanicalLeverGraphic
      label={label}
      reversed={reversed}
      color={label === '1' ? '#426778' : '#a14f3a'}
    />
  );
}

function TrackView({ branch, step }: Position) {
  const active = branch ? 'abzweig' : 'gerade';
  const aspect = step < 3 ? 'halt' : branch ? 'diverging' : 'proceed';
  return (
    <div className="landing-track-view">
      <TurnoutDiagram
        sw={{
          id: 'W01',
          nodeId: '',
          stem: 'stamm',
          branches: ['gerade', 'abzweig'],
          active,
        }}
        side={-1}
        locked={step > 0}
      />
      <svg viewBox="0 0 170 160" aria-hidden="true">
        <FrontSignalArtwork kind="ground" variant="mast" clear={step >= 2} />
      </svg>
      <svg viewBox="0 0 170 160" aria-hidden="true">
        <FrontSignalArtwork kind="semaphore" arms={2} aspect={aspect} />
      </svg>
    </div>
  );
}

function hint({ branch, step, direction, releasing }: Position) {
  const track = branch ? 2 : 1;
  const movement = direction === 'inbound' ? 'Einfahrt' : 'Ausfahrt';
  if (!step)
    return `Wähle mit der Weiche das Gleis. Lege dann den Knebel für Gleis ${track} um.`;
  if (releasing && step === 1)
    return `Stelle den Knebel für Gleis ${track} zurück, um die Weiche zu entriegeln.`;
  if (releasing)
    return 'Das Hauptsignal zeigt Halt. Stelle jetzt das Sperrsignal zurück.';
  if (step === 1)
    return `Die Weiche ist für Gleis ${track} verschlossen. Ziehe den Sperrsignalhebel.`;
  if (step === 2)
    return 'Rangieren ist erlaubt. Ziehe für die Zugfahrt den Hauptsignalhebel.';
  return `Die ${movement} ist frei. Zum Auflösen stellst du zuerst das Hauptsignal auf Halt.`;
}

function nextLever({ step, releasing }: Position) {
  if (step === 3 || (step === 2 && !releasing)) return 2;
  if (step === 2 || (step === 1 && !releasing)) return 1;
  return null;
}

function leverLabels({ branch, step, direction }: Position) {
  const signal = direction === 'inbound' ? 'A' : branch ? 'Q2' : 'Q1';
  const aspect = step < 3 ? 'Halt' : branch ? 'Langsamfahrt' : 'Fahrt';
  return [
    ['Weiche', '1', branch ? '− Abzweig' : '+ Gerade'],
    ['Sperrsignal', 'Sh', step >= 2 ? 'Frei' : 'Halt'],
    ['Hauptsignal', signal, aspect],
  ];
}

function toggleLever(
  { branch, step, direction, change }: ControlsProps,
  index: number,
) {
  if (!index)
    return change({ branch: !branch, step, direction, releasing: false });
  const releasing = step > index;
  change({ branch, direction, releasing, step: releasing ? index : index + 1 });
}

function Controls(props: ControlsProps) {
  const { branch, step } = props;
  return (
    <div className="landing-levers">
      {leverLabels(props).map(([name, label, state], index) => (
        <button
          key={name}
          type="button"
          aria-pressed={index === 0 ? branch : step > index}
          disabled={index === 0 ? step > 0 : step < index || step > index + 1}
          data-next={nextLever(props) === index}
          onClick={() => toggleLever(props, index)}
        >
          <strong>
            {index === 0 && step > 0 && (
              <LockKeyhole size={14} aria-label="Verschlossen" />
            )}
            {name}
          </strong>
          <Lever label={label} reversed={index === 0 ? branch : step > index} />
          <span>{state}</span>
        </button>
      ))}
    </div>
  );
}

export function LeverBank() {
  const [position, change] = useState<Position>({
    branch: false,
    step: 0,
    releasing: false,
    direction: 'inbound',
  });
  const inbound = position.direction === 'inbound';
  return (
    <div className="landing-bank" role="group" aria-label="Hebelbank">
      <div className="landing-apparatus">
        <BlockPreview {...position} change={change} />
        <Controls {...position} change={change} />
      </div>
      <div className="landing-instructions" role="status">
        <p className="landing-kicker">
          VORSCHAU · {inbound ? 'EINFAHRT AUS' : 'AUSFAHRT NACH'} WESTHAFEN
        </p>
        <p>{hint(position)}</p>
      </div>
      <TrackView {...position} />
    </div>
  );
}
