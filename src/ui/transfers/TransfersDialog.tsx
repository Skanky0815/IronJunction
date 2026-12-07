import { useState } from 'react';
import { Dialog } from '../common/Dialog';
import { Tabs } from '../common/Tabs';
import type { AppCtx } from '../app/derive';
import { neighbourStations } from '../../simulation/neighbour-stock';
import { TransferDeparture } from './TransferDeparture';
import { NeighbourPanel } from './NeighbourPanel';

function TransfersPanel({ ctx }: { ctx: AppCtx }) {
  const stations = neighbourStations(ctx.state.network);
  const [tab, setTab] = useState(stations[0]?.id ?? '');
  const station = stations.find((s) => s.id === tab) ?? stations[0];
  return (
    <div className="transfers">
      <Tabs
        label="Nachbarbahnhöfe"
        items={stations.map((s) => [s.id, s.name] as const)}
        value={station?.id ?? null}
        onChange={setTab}
      />
      {station && (
        <NeighbourPanel ctx={ctx} state={ctx.state} station={station} />
      )}
    </div>
  );
}

export function TransfersDialog({ ctx }: { ctx: AppCtx }) {
  const { serviceDialog, setServiceDialog } = ctx.ui.panels;
  if (serviceDialog !== 'transfers') return null;
  return (
    <Dialog
      label="Übergaben"
      title="Übergaben"
      size="large"
      belowHeader
      className="service-dialog transfers-dialog"
      onClose={() => setServiceDialog(null)}
    >
      <TransferDeparture ctx={ctx} />
      <TransfersPanel ctx={ctx} />
    </Dialog>
  );
}
