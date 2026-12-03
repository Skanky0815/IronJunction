import { CargoPanel } from '../CargoPanel';
import { Tabs } from '../common/Tabs';
import type { AppCtx } from '../app/derive';
import type { OrdersTab } from '../app/useAppUi';
import { TransportOverview } from './TransportOverview';

const tabs = [
  ['transports', 'Transporte'],
  ['wagons', 'Wagen'],
] as const satisfies readonly (readonly [OrdersTab, string])[];

export function OrdersPanel({ ctx }: { ctx: AppCtx }) {
  const { ordersTab, setOrdersTab } = ctx.ui.nav;
  return (
    <>
      <Tabs
        className="traffic-tabs"
        label="Aufträge"
        items={tabs}
        value={ordersTab}
        onChange={setOrdersTab}
      />
      {ordersTab === 'transports' ? (
        <TransportOverview state={ctx.state} command={ctx.command} />
      ) : (
        <CargoPanel
          state={ctx.state}
          command={ctx.command}
          controls={ctx.controls}
          selectVehicle={(id) => ctx.ui.select({ kind: 'vehicle', id })}
        />
      )}
    </>
  );
}
