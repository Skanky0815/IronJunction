import { operatingRegion } from '../../levels/regions';
import { useCallback, useMemo, useState } from 'react';
import { railways } from '../../shared/railways';
import { stateLevel } from '../../levels/catalog';
import { realmNetwork } from '../../levels/network/realm';
import type { AppCtx } from '../app/derive';
import { Dialog } from '../common/Dialog';
import { lineOverview } from './line-overview-view';
import type { MapSwitch } from './MapDivider';
import { MapPath } from './MapPath';
import { RealmMap, type HomeNetwork } from './RealmMap';
import { RegionView } from './RegionView';
import { StationNetworkView } from './StationNetworkView';

export type MapView =
  { kind: 'realm' } | { kind: 'home' } | { kind: 'region'; id: string };

function useHome({ state }: AppCtx) {
  const level = stateLevel(state);
  const name = state.network.stations?.[0]?.name ?? 'Bahnhof';
  const railway = level?.menu.region ?? 'preussen';
  const position = state.region ? operatingRegion(state).at : undefined;
  const home = useMemo<HomeNetwork>(
    () => ({ name, railway, position }),
    [name, railway, position],
  );
  return { home, homeId: level?.id };
}

function useView(ctx: AppCtx, homeId?: string) {
  const { setLinePick } = ctx.ui.panels;
  const [hidden, setHidden] = useState(false);
  const [view, setView] = useState<MapView>({ kind: 'home' });
  const [town, setTown] = useState<string | null>(null);
  const show = useCallback(
    (next: MapView) => {
      setTown(null);
      setHidden(false);
      setLinePick(null);
      setView(next);
    },
    [setLinePick],
  );
  const open = useCallback(
    (id: string | null) => show(id ? { kind: 'region', id } : { kind: 'home' }),
    [show],
  );
  const toHome = () => {
    show({ kind: 'home' });
    if (homeId) setLinePick({ kind: 'station', id: homeId });
  };
  const toggle = () => setHidden(!hidden);
  const map: MapSwitch = { hidden, toggle };
  return { view, show, open, toHome, town, setTown, map };
}

function LineOverview({ ctx }: { ctx: AppCtx }) {
  const { home, homeId } = useHome(ctx);
  const { view, show, open, toHome, map, ...towns } = useView(ctx, homeId);
  const realm = realmNetwork();
  const region =
    view.kind === 'region' && realm.regions.find((r) => r.id === view.id);
  const title = `${railways[home.railway]} · ${home.name}`;
  return (
    <>
      <MapPath
        place={
          view.kind === 'realm' ? null : region || { ...home, name: title }
        }
        toRealm={() => show({ kind: 'realm' })}
        toHome={toHome}
      />
      {view.kind === 'realm' && <RealmMap {...{ realm, home, open }} />}
      {region && <RegionView {...{ realm, region, open, ...towns }} />}
      {view.kind === 'home' && (
        <StationNetworkView
          {...{ ctx, home, homeId, title }}
          lines={lineOverview(ctx.state)}
          map={map}
        />
      )}
    </>
  );
}

export function LineOverviewDialog({ ctx }: { ctx: AppCtx }) {
  const { panels } = ctx.ui;
  if (panels.serviceDialog !== 'line') return null;
  return (
    <Dialog
      label="Streckenübersicht"
      title="Streckenübersicht"
      size="large"
      belowHeader
      className="service-dialog line-overview-dialog"
      onClose={() => panels.setServiceDialog(null)}
    >
      <LineOverview ctx={ctx} />
    </Dialog>
  );
}
