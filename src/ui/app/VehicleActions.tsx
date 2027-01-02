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
      <TransferButton {...props} />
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
