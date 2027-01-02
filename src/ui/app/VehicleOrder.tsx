import { MovementControls } from './MovementControls';
import { QuarryProgress } from '../QuarryProgress';
import { ArrowRight, MapPin, Settings2 } from 'lucide-react';
import type { VehicleProps } from './derive';
import { useShortcut } from '../keyboard/useShortcut';
import { JourneyTargetInfo } from './JourneyTargetInfo';

type Props = Omit<VehicleProps, 'vehicle'>;

function TargetButton({ ctx, consist }: Props) {
  const { powered, automatic, handling, reservation } = ctx.sel;
  const { mode, setMode } = ctx.ui.nav;
  const shortcut = useShortcut('route', 'Fahrziel setzen');
  return (
    <button
      {...shortcut.props}
      title={shortcut.title}
      className="primary full"
      disabled={
        !powered ||
        automatic ||
        handling ||
        consist.uncoupling?.split === false ||
        consist.target !== null ||
        !!reservation ||
        !!consist.service
      }
      onClick={() => setMode(mode === 'route' ? 'select' : 'route')}
    >
      <MapPin size={16} />
      {mode === 'route' ? 'Ziel auf der Karte wählen' : 'Fahrziel setzen'}
      <ArrowRight size={16} />
    </button>
  );
}

export function VehicleOrder(props: VehicleProps) {
  const { ctx, consist } = props;
  return (
    <>
      <div className="section-title">
        {ctx.sel.automatic ? 'AUTOMATISCHER STRECKENDIENST' : 'FAHRAUFTRAG'}
        <Settings2 size={13} />
      </div>
      <MovementControls {...props} />
      <QuarryProgress state={ctx.state} consist={consist} />
      <JourneyTargetInfo ctx={ctx} consist={consist} />
      <TargetButton ctx={ctx} consist={consist} />
    </>
  );
}
