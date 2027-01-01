import { operatingRegion } from '../../levels/regions';
import { LocalStation } from './LocalStation';
import { useCallback, useMemo, useState } from 'react';
import { lineId } from '../../levels/network/station-graph';
import type { AppCtx } from '../app/derive';
import type { OverviewLine } from './line-overview-view';
import { DetailPane } from './DetailPane';
import { MapDivider, type MapSwitch } from './MapDivider';
import { MapLegend } from './MapLegend';
import { STATION_SCENE, districtScene, type MapScene } from './map-scene';
import { NetworkMap } from './NetworkMap';
import { GraphStationDetail, HomeDetail } from './PlaceDetail';
import type { HomeNetwork } from './RealmMap';
import { TownSites } from './TownSites';
import { branchAt } from '../../simulation/branch-station';
import { industry } from '../../simulation/industries';
import { StationDetail, StationIndustry } from './StationDetail';
import { TrainDetail } from './TrainDetail';
import { TrainMarkers, type LineFocus } from './TrainMarkers';
import type { Fit } from './use-map-camera';

type Props = {
  ctx: AppCtx;
  home: HomeNetwork;
  homeId?: string;
  title: string;
  lines: OverviewLine[];
};

function useLineFocus(ctx: AppCtx): LineFocus {
  const { linePick, setLinePick } = ctx.ui.panels;
  const [hovered, hover] = useState<string | null>(null);
  const pickedTrain = linePick?.kind === 'train' ? linePick.id : null;
  const pickStation = useCallback(
    (id: string) => setLinePick({ kind: 'station', id }),
    [setLinePick],
  );
  return {
    hover,
    toggle: (id) =>
      setLinePick(pickedTrain === id ? null : { kind: 'train', id }),
    pickStation,
    active: hovered ?? pickedTrain,
    station: linePick?.kind === 'station' ? linePick.id : null,
  };
}

function BackToTrains({ ctx }: { ctx: AppCtx }) {
  return (
    <button
      className="secondary"
      onClick={() => ctx.ui.panels.setLinePick(null)}
    >
      Alle Züge
    </button>
  );
}

function Detail({
  ctx,
  home,
  homeId,
  lines,
  focus,
}: Props & { focus: LineFocus }) {
  const train = lines
    .flatMap((l) => [...l.trains, ...l.offers])
    .find((t) => t.consistId === focus.active);
  if (train)
    return (
      <>
        {(ctx.state.region || ctx.state.linked?.freightRun) && (
          <BackToTrains ctx={ctx} />
        )}
        <TrainDetail state={ctx.state} train={train} />
      </>
    );
  if (focus.station)
    return <PickedStation {...{ ctx, lines, homeId, id: focus.station }} />;
  if (ctx.state.region || ctx.state.linked?.freightRun)
    return <TrafficList lines={lines} focus={focus} />;
  return (
    <HomeDetail
      {...home}
      reported={lines.filter((l) => !l.origin).map((l) => l.name)}
    />
  );
}

function TrafficList({
  lines,
  focus,
}: {
  lines: OverviewLine[];
  focus: LineFocus;
}) {
  const trips = lines.flatMap((l) => l.trains);
  return (
    <>
      <h3>
        Im Netz unterwegs{' '}
        <small>
          {trips.length} {trips.length === 1 ? 'Zug' : 'Züge'}
        </small>
      </h3>
      <div className="network-trips">
        {trips.map((t) => (
          <button key={t.consistId} onClick={() => focus.toggle(t.consistId)}>
            <b>{t.label}</b> {t.route}
            <small>{t.status}</small>
          </button>
        ))}
      </div>
      {!trips.length && <p>Derzeit ist keine Streckenfahrt gemeldet.</p>}
    </>
  );
}

type StationProps = Pick<Props, 'ctx' | 'lines' | 'homeId'> & { id: string };

function IndustryDetail({ ctx, id }: Pick<StationProps, 'ctx' | 'id'>) {
  return (
    <div className="line-station-detail">
      <h3>{industry(id, ctx.state).name}</h3>
      <StationIndustry key={id} ctx={ctx} id={id} />
    </div>
  );
}

function PickedStation({ ctx, lines, homeId, id }: StationProps) {
  const region = operatingRegion(ctx.state);
  const border = region.borders.find((e) => e.id === id);
  if (border) return <DistrictEnd id={border.name} />;
  if (
    ctx.state.region &&
    homeId !== id &&
    region.places[id]?.economy.kind === 'sites'
  )
    return <TownSites ctx={ctx} id={id} />;
  const line = lines.find((l) => !l.origin && l.neighbourId === id);
  if (line) return <StationDetail ctx={ctx} line={line} />;
  if (id === homeId && (ctx.state.region || ctx.state.linked?.freightRun))
    return <LocalStation ctx={ctx} id={id} />;
  if (
    branchAt(ctx.state, id) ||
    (ctx.state.region && ctx.state.economy.industries.some((i) => i.id === id))
  )
    return <IndustryDetail ctx={ctx} id={id} />;
  return (
    <GraphStationDetail
      id={id}
      home={id === homeId}
      region={ctx.state.region ? region : undefined}
    />
  );
}

function useHomeFit(scene: MapScene, homeId?: string) {
  return useMemo<Fit>(() => {
    const { box, places } = scene;
    const at = places.find((p) => p.id === homeId) ?? places[0];
    const focus = {
      x: at.x + Math.sign(box.x + box.width / 2 - at.x) * 135,
      y: at.y + Math.sign(box.y + box.height / 2 - at.y) * 120,
    };
    return {
      box,
      most: 1.25,
      foot: 50,
      focus,
      whole: scene !== STATION_SCENE,
    };
  }, [homeId, scene]);
}

function StationMap(props: Props & { focus: LineFocus }) {
  const { home, homeId, title, lines, focus } = props;
  const link = props.ctx.state.linked;
  const districts =
    props.ctx.state.region ||
    link?.freightRun ||
    link?.regional?.train.calls.length === 6;
  const scene = districts
    ? districtScene(operatingRegion(props.ctx.state))
    : STATION_SCENE;
  const reported = lines
    .map((l) => lineId(l.origin ?? homeId ?? '', l.neighbourId))
    .join();
  const live = useMemo(() => new Set(reported.split(',')), [reported]);
  return (
    <NetworkMap
      {...{ live, name: title, railway: home.railway }}
      scene={scene}
      fit={useHomeFit(scene, homeId)}
      home={homeId}
      picked={focus.station}
      pick={focus.pickStation}
      open={focus.pickStation}
    >
      <TrainMarkers scene={scene} home={homeId} lines={lines} focus={focus} />
    </NetworkMap>
  );
}

export function StationNetworkView(props: Props & { map: MapSwitch }) {
  const { hidden } = props.map;
  const focus = useLineFocus(props.ctx);
  return (
    <div className={`line-sheet has-divider ${hidden ? 'is-wide' : ''}`}>
      <div className="line-map-slot" inert={hidden} aria-hidden={hidden}>
        <StationMap {...props} focus={focus} />
      </div>
      <MapDivider {...props.map} />
      <DetailPane>
        <Detail {...props} focus={focus} />
      </DetailPane>
      <MapLegend trains />
    </div>
  );
}

function DistrictEnd({ id }: { id: string }) {
  return (
    <h3>
      {id} <small>Nachbarbezirk</small>
    </h3>
  );
}
