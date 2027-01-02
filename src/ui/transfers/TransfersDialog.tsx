import { districtDuty } from '../../simulation/district-duty';
import { openTrip } from '../../simulation/transfer-depart';
import { stationById } from '../../simulation/neighbour-stock';
import { trainLabel } from '../../simulation/train-numbers';
import { ArrowLeftRight } from 'lucide-react';
import { Dialog } from '../common/Dialog';
import type { AppCtx } from '../app/derive';
import { TransferDeparture } from './TransferDeparture';
import './transfers.css';

function title(ctx: AppCtx) {
  const id = ctx.ui.panels.transferLocomotiveId;
  if (id && districtDuty(ctx.state, id)) return 'Dg · Rückfahrt';
  const trip = id && openTrip(ctx.state, id);
  if (!trip || trip.phase !== 'arrived') return 'Übergabe';
  const station = stationById(ctx.state.network, trip.neighbourId);
  return `Übergabe · ${trainLabel(trip.train)} in ${station?.name ?? trip.neighbourId}`;
}

export function TransfersDialog({ ctx }: { ctx: AppCtx }) {
  const { serviceDialog, setServiceDialog } = ctx.ui.panels;
  if (serviceDialog !== 'transfers') return null;
  return (
    <Dialog
      label="Übergabe"
      title={
        <span className="transfer-dialog-title">
          <ArrowLeftRight size={23} />
          {title(ctx)}
        </span>
      }
      size="large"
      belowHeader
      className="service-dialog transfers-dialog"
      onClose={() => setServiceDialog(null)}
    >
      <TransferDeparture ctx={ctx} />
    </Dialog>
  );
}
