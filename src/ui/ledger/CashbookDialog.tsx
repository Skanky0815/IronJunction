import { useChangeSound } from '../sound/useSounds';
import { coalBunkers } from '../../simulation/coal-bunkers';
import { deliveryRoute } from '../../simulation/delivery-route';
import { useState } from 'react';
import { Dialog } from '../common/Dialog';
import { Tabs } from '../common/Tabs';
import type { AppCtx } from '../app/derive';
import { CoalSupply } from './CoalSupply';
import { FleetCosts } from './FleetCosts';
import { LedgerJournal } from './LedgerJournal';
import { LedgerOverview } from './LedgerOverview';
import { ProcurementPanel } from './ProcurementPanel';

type CashbookTab = 'journal' | 'overview' | 'vehicles' | 'purchase' | 'coal';
const tabs = [
  ['journal', 'Kassenbuch'],
  ['overview', 'Übersicht'],
  ['vehicles', 'Fahrzeugkosten'],
  ['purchase', 'Beschaffung'],
  ['coal', 'Kohle'],
] as const;

function availableTabs(state: AppCtx['state']) {
  return tabs.filter(([key]) => {
    if (key === 'coal') return coalBunkers(state).length > 0;
    if (key === 'purchase') return !!deliveryRoute(state)?.active;
    return true;
  });
}

export function CashbookPanel({ ctx }: { ctx: AppCtx }) {
  const [tab, setTab] = useState<CashbookTab>('journal');
  const { state, command } = ctx;
  useChangeSound(tab, 'page', true);
  const available = availableTabs(state);
  return (
    <div className="cashbook">
      <Tabs
        label="Kassenbuch"
        items={available}
        value={tab}
        onChange={setTab}
      />
      {tab === 'journal' && <LedgerJournal state={state} />}
      {tab === 'overview' && <LedgerOverview state={state} />}
      {tab === 'vehicles' && <FleetCosts state={state} />}
      {tab === 'purchase' && (
        <ProcurementPanel state={state} command={command} />
      )}
      {tab === 'coal' && <CoalSupply state={state} command={command} />}
    </div>
  );
}

export function CashbookDialog({ ctx }: { ctx: AppCtx }) {
  const { serviceDialog, setServiceDialog } = ctx.ui.panels;
  const open = serviceDialog === 'cashbook';
  useChangeSound(open, 'ledger', open);
  if (!open) return null;
  return (
    <Dialog
      label="Kassenbuch"
      title="Kassenbuch"
      size="large"
      belowHeader
      className="service-dialog cashbook-dialog"
      onClose={() => setServiceDialog(null)}
    >
      <CashbookPanel ctx={ctx} />
    </Dialog>
  );
}
