import { StationContact } from './StationContact';
import { operatingRegion } from '../../levels/regions';
import { useState } from 'react';
import { remoteId } from '../../levels/network/regional-sites';
import type { AppCtx } from '../app/derive';
import { Tabs } from '../common/Tabs';
import { MaterialFlow } from '../economy/IndustryDialog';
import { NeighbourTile } from '../freight/NeighbourTile';

export function TownSites({ ctx, id }: { ctx: AppCtx; id: string }) {
  const town = operatingRegion(ctx.state).places[id];
  const plan = town.economy;
  if (plan.kind !== 'sites') throw Error('Keine Betriebsliste für ' + id);
  const items = plan.sites.map((x): [string, string] => [
    remoteId(plan, x.id),
    x.name,
  ]);
  const [picked, select] = useState(items[0][0]);
  const current = items.some(([key]) => key === picked) ? picked : items[0][0];
  return (
    <div className="line-station-detail">
      <h3>{town.name}</h3>
      <StationContact id={id} />
      {ctx.state.economy.industries.some((i) => i.id === id) && (
        <NeighbourTile ctx={ctx} id={id} />
      )}
      <Tabs label="Betriebe" items={items} value={current} onChange={select} />
      <MaterialFlow state={ctx.state} id={current} key={current} />
    </div>
  );
}
