import {
  ArrowRight,
  Check,
  LockKeyhole,
  MapPin,
  Navigation,
  Settings2,
} from 'lucide-react';
import { ReleaseRoute } from '../RouteOperations';
import type { VehicleProps } from './derive';
import { useShortcut } from '../keyboard/useShortcut';

type Props = Omit<VehicleProps, 'vehicle'>;

function orderHint({ ctx, consist }: Props) {
  const phase = ctx.sel.reservation?.phase;
  return consist.target !== null
    ? phase === 'set'
      ? 'Fahrstraße verriegelt · wartet auf Signalfreigabe'
      : 'Fahrt entlang des Gleisnetzes'
    : phase === 'held'
      ? 'Fahrstraße vor dem nächsten Manöver auflösen'
      : 'Warte auf nächsten Auftrag';
}

function OrderStatus({ ctx, consist }: Props) {
  const running = consist.target !== null;
  return (
    <div className={`order-status ${running ? 'running' : ''}`}>
      <span className="status-symbol">
        {running ? <Navigation size={16} /> : <Check size={16} />}
      </span>
      <span>
        <b>{consist.status}</b>
        <small>{orderHint({ ctx, consist })}</small>
      </span>
    </div>
  );
}

function JourneyGoal({ ctx, consist }: Props) {
  if (!consist.journey) return null;
  return (
    <p className="planned-destination" data-testid="journey-goal">
      Fahrauftrag: {ctx.state.network.edges[consist.journey.edgeId].name} ·{' '}
      {consist.journey.distance.toFixed(0)} m. Weiterfahrt erfolgt nach
      Signalfreigabe automatisch.
    </p>
  );
}

function RouteHandling({ ctx, consist }: Props) {
  const { reservation, automatic, operator } = ctx.sel;
  return (
    <>
      {consist.plan && !consist.journey && (
        <button
          className="primary full set-route"
          disabled={!!reservation}
          onClick={() =>
            ctx.command({ type: 'setRoute', consistId: consist.id })
          }
        >
          <LockKeyhole size={15} />
          Fahrstraße festlegen
        </button>
      )}
      {reservation && (!automatic || operator) && (
        <ReleaseRoute
          autoStart={!!consist.journey}
          route={reservation}
          command={ctx.command}
        />
      )}
    </>
  );
}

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

export function VehicleOrder({ ctx, consist }: VehicleProps) {
  return (
    <>
      <div className="section-title">
        {ctx.sel.automatic ? 'AUTOMATISCHER STRECKENDIENST' : 'FAHRAUFTRAG'}
        <Settings2 size={13} />
      </div>
      <OrderStatus ctx={ctx} consist={consist} />
      <JourneyGoal ctx={ctx} consist={consist} />
      <RouteHandling ctx={ctx} consist={consist} />
      <TargetButton ctx={ctx} consist={consist} />
    </>
  );
}
