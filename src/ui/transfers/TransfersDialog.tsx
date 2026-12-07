import { ArrowLeftRight } from 'lucide-react';
import { Dialog } from '../common/Dialog';
import type { AppCtx } from '../app/derive';
import { TransferDeparture } from './TransferDeparture';
import './transfers.css';

export function TransfersDialog({ ctx }: { ctx: AppCtx }) {
  const { serviceDialog, setServiceDialog } = ctx.ui.panels;
  if (serviceDialog !== 'transfers') return null;
  return (
    <Dialog
      label="Übergabe"
      title={
        <span className="transfer-dialog-title">
          <ArrowLeftRight size={23} />
          Übergabe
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
