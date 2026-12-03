import { FrontSignalArtwork } from './FrontSignalArtwork';
import { Figure, FigureRow } from './Figure';

function SignalFigure({
  caption,
  children,
  large = true,
}: {
  caption: string;
  large?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Figure
      caption={caption}
      viewBox="0 0 170 160"
      label={caption}
      large={large}
    >
      <path d="M30 147H142" stroke="#bfc6b2" strokeWidth="2" />
      {children}
    </Figure>
  );
}

export function MainSignalFigures() {
  return (
    <FigureRow>
      <SignalFigure caption="Hp 0 · Halt">
        <FrontSignalArtwork kind="semaphore" arms={1} aspect="halt" />
      </SignalFigure>
      <SignalFigure caption="Hp 1 · Fahrt">
        <FrontSignalArtwork kind="semaphore" arms={1} aspect="proceed" />
      </SignalFigure>
      <SignalFigure caption="Hp 2 · Langsamfahrt (Abzweig)">
        <FrontSignalArtwork kind="semaphore" arms={2} aspect="diverging" />
      </SignalFigure>
    </FigureRow>
  );
}

export function DistantAndGroundFigures() {
  return (
    <>
      <div data-testid="distant-signal-figures">
        <FigureRow>
          <SignalFigure caption="Vorsignal · Halt erwarten">
            <FrontSignalArtwork kind="distant" clear={false} />
          </SignalFigure>
          <SignalFigure caption="Vorsignal · Fahrt erwarten">
            <FrontSignalArtwork kind="distant" clear />
          </SignalFigure>
        </FigureRow>
      </div>
      <div data-testid="ground-signal-figures">
        <GroundSignalFigures variant="low" />
        <GroundSignalFigures variant="mast" />
      </div>
    </>
  );
}
function GroundSignalFigures({ variant }: { variant: 'low' | 'mast' }) {
  const name = variant === 'low' ? 'Zwerg' : 'Mast';
  return (
    <FigureRow>
      {[false, true].map((clear) => {
        const caption = `Formsperrsignal · ${name} · ${clear ? 'Fahrverbot aufgehoben' : 'Halt'}`;
        return (
          <SignalFigure
            key={caption}
            caption={caption}
            large={variant === 'mast'}
          >
            <FrontSignalArtwork kind="ground" variant={variant} clear={clear} />
          </SignalFigure>
        );
      })}
    </FigureRow>
  );
}
