import { LocalStation } from './LocalStation';
import { useCallback, useMemo, useState } from 'react';
import { lineId } from '../../levels/network/station-graph';
import type { AppCtx } from '../app/derive';
import type { OverviewLine } from './line-overview-view';
import { DetailPane } from './DetailPane';
import { MapDivider, type MapSwitch } from './MapDivider';
import { MapLegend } from './MapLegend';
import { STATION_SCENE } from './map-scene';
import { NetworkMap } from './NetworkMap';
import { GraphStationDetail, HomeDetail } from './PlaceDetail';
import type { HomeNetwork } from './RealmMap';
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
  if (train) return <TrainDetail state={ctx.state} train={train} />;
  const line = lines.find((l) => l.neighbourId === focus.station);
  if (line) return <StationDetail ctx={ctx} line={line} />;
  if (focus.station && focus.station === homeId && ctx.state.linked?.freightRun)
    return <LocalStation ctx={ctx} id={focus.station} />;
  if (focus.station && branchAt(ctx.state, focus.station))
    return (
      <div className="line-station-detail">
        <h3>{industry(focus.station, ctx.state).name}</h3>
        <StationIndustry key={focus.station} ctx={ctx} id={focus.station} />
      </div>
    );
  if (focus.station)
    return (
      <GraphStationDetail id={focus.station} home={focus.station === homeId} />
    );
  return <HomeDetail {...home} reported={lines.map((l) => l.name)} />;
}

function useHomeFit(homeId?: string) {
  return useMemo<Fit>(() => {
    const { box, places } = STATION_SCENE;
    const at = places.find((p) => p.id === homeId) ?? places[0];
    const focus = {
      x: at.x + Math.sign(box.x + box.width / 2 - at.x) * 135,
      y: at.y + Math.sign(box.y + box.height / 2 - at.y) * 120,
    };
    return { box, most: 1.25, foot: 50, focus };
  }, [homeId]);
}

function StationMap(props: Props & { focus: LineFocus }) {
  const { home, homeId, title, lines, focus } = props;
  const reported = lines.map((l) => l.neighbourId).join();
  const live = useMemo(
    () => new Set(reported.split(',').map((id) => lineId(homeId ?? '', id))),
    [reported, homeId],
  );
  return (
    <NetworkMap
      {...{ live, name: title, railway: home.railway }}
      scene={STATION_SCENE}
      fit={useHomeFit(homeId)}
      home={homeId}
      picked={focus.station}
      pick={focus.pickStation}
      open={focus.pickStation}
    >
      <TrainMarkers home={homeId} lines={lines} focus={focus} />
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
