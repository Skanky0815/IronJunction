import { lineFor } from '../../simulation/train-services';
import { locate } from '../../simulation/track';
import { shortTrack } from '../../shared/level-interlocking';
import {
  manualPassenger,
  passengerReason,
} from '../../simulation/passenger-preparation';
import { clock } from '../../simulation/special-trains';
import { departureNumber } from '../../simulation/linked-plan';
import { TransferButton } from '../transfers/TransferButton';
import { ExpressGoodsButton } from './ExpressGoodsButton';
import { LineEngineRequest } from '../transfers/LineEngineRequest';
import { PickupButton } from '../freight/FreightWagons';
import { Square } from 'lucide-react';
import type { VehicleProps } from './derive';
import { useShortcut } from '../keyboard/useShortcut';
import { cancellableService } from '../../simulation/service';

const cancelLabels = {
  sand: 'Besandung abbrechen',
  deslag: 'Entschlacken abbrechen',
  smokebox: 'Reinigung abbrechen',
};

function StopButton({ ctx, consist }: Omit<VehicleProps, 'vehicle'>) {
  const { automatic, reservation } = ctx.sel;
  const kind = cancellableService(consist.service);
  const cancel = kind && cancelLabels[kind];
  const shortcut = useShortcut('stop', 'Anhalten');
  return (
    <button
      {...shortcut.props}
      title={shortcut.title}
      className="danger full stop-button"
      disabled={
        automatic ||
        (!cancel &&
          !consist.quarry &&
          !consist.journey &&
          !consist.uncoupling?.nextGoal &&
          reservation?.phase !== 'active')
      }
      onClick={() => ctx.command({ type: 'stop', consistId: consist.id })}
    >
      <Square size={12} />
      {cancel ??
        (consist.target !== null ? 'Anhalten' : 'Fahrauftrag abbrechen')}
    </button>
  );
}

export function VehicleActions(props: VehicleProps) {
  return props.vehicle.kind === 'locomotive' ? (
    <div className="vehicle-action-buttons">
      <ServiceButton {...props} />
      <ExpressGoodsButton {...props} />
      <StopButton ctx={props.ctx} consist={props.consist} />
    </div>
  ) : (
    <>
      <PickupButton ctx={props.ctx} consist={props.consist} />
      <LineEngineRequest {...props} />
    </>
  );
}

function ServiceButton(props: VehicleProps) {
  const { ctx, consist } = props;
  const r = manualPassenger(ctx.state, consist.id);
  if (!r) return <TransferButton {...props} />;
  const reason = passengerReason(ctx.state, r, consist);
  const n = ctx.state.network;
  const front = locate(n, consist.path, consist.head);
  const track = reason ? 'Bahnsteig' : shortTrack(n, front.edgeId);
  const label = r.terminates ? 'Dienst beenden' : 'Bereit für den Dienst';
  return (
    <>
      <p>
        {lineFor(ctx.state, r.service).category} {departureNumber(ctx.state, r)}{' '}
        · {r.terminates ? 'Dienstende' : `${track} · ${clock(r.departure)} Uhr`}
        {reason && <span> · {reason}</span>}
      </p>
      <button
        className="primary full"
        disabled={!!reason}
        title={reason ?? undefined}
        onClick={() =>
          ctx.command({ type: 'readyPassenger', consistId: consist.id })
        }
      >
        {label}
      </button>
    </>
  );
}
