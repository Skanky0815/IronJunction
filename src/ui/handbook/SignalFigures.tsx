import type { Signal } from '../../shared/types';
import {
  DistantGraphic,
  GroundGraphic,
  SemaphoreGraphic,
} from '../signal/SignalGraphics';
import { Figure, FigureRow } from './Figure';

function exampleSignal(id: string, arms: 1 | 2): Signal {
  return {
    id,
    name: id,
    kind: 'semaphore',
    arms,
    position: { edgeId: '', distance: 0, direction: 1 },
    interlockingId: '',
    enabled: true,
  };
}

const twoArms = exampleSignal('A', 2);
const oneArm = exampleSignal('V', 1);

function SignalFigure({
  caption,
  children,
}: {
  caption: string;
  children: React.ReactNode;
}) {
  return (
    <Figure caption={caption} viewBox="0 0 170 160" label={caption}>
      <path d="M30 147H142" stroke="#bfc6b2" strokeWidth="2" />
      {children}
    </Figure>
  );
}

export function MainSignalFigures() {
  return (
    <FigureRow>
      <SignalFigure caption="Hp 0 · Halt">
        <SemaphoreGraphic signal={oneArm} clear={false} aspect="halt" />
      </SignalFigure>
      <SignalFigure caption="Hp 1 · Fahrt">
        <SemaphoreGraphic signal={oneArm} clear aspect="proceed" />
      </SignalFigure>
      <SignalFigure caption="Hp 2 · Langsamfahrt (Abzweig)">
        <SemaphoreGraphic signal={twoArms} clear aspect="diverging" />
      </SignalFigure>
    </FigureRow>
  );
}

export function DistantAndGroundFigures() {
  return (
    <FigureRow>
      <SignalFigure caption="Vorsignal · Halt erwarten">
        <DistantGraphic clear={false} />
      </SignalFigure>
      <SignalFigure caption="Vorsignal · Fahrt erwarten">
        <DistantGraphic clear />
      </SignalFigure>
      <SignalFigure caption="Formsperrsignal · Zwerg · Halt">
        <GroundGraphic clear={false} variant="low" />
      </SignalFigure>
      <SignalFigure caption="Formsperrsignal · Zwerg · Fahrverbot aufgehoben">
        <GroundGraphic clear variant="low" />
      </SignalFigure>
      <SignalFigure caption="Formsperrsignal · Mast · Halt">
        <GroundGraphic clear={false} />
      </SignalFigure>
      <SignalFigure caption="Formsperrsignal · Mast · Fahrverbot aufgehoben">
        <GroundGraphic clear />
      </SignalFigure>
    </FigureRow>
  );
}
