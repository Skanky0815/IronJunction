import { useRef, type PointerEvent } from 'react';
import { placeStation } from './draft';
import { cardHeight, rowsAt } from './map-geometry';
import { MapLegend } from './MapLegend';
import { MapLines, type Place } from './MapLines';
import type { Point, StationNode } from './model';
import { StationCard } from './StationCard';
import { useMapView } from './use-map-view';
import type { StartDrag } from './use-drag';
import type { Planner } from './use-planner';

const MARGIN = 100;

type Props = {
  planner: Planner;
  start: StartDrag;
  target: string | null;
};

function useStationMove(planner: Planner, scale: number) {
  const grip = useRef<{ x: number; y: number; at: StationNode } | null>(null);
  return (at: StationNode) => ({
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      if (e.button !== 0) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      grip.current = { x: e.clientX, y: e.clientY, at };
    },
    onPointerMove: (e: PointerEvent) => {
      const g = grip.current;
      if (!g) return;
      const dx = (e.clientX - g.x) / scale;
      const dy = (e.clientY - g.y) / scale;
      if (Math.hypot(dx, dy) < 4) return;
      const x = Math.max(MARGIN, Math.round(g.at.x + dx));
      const y = Math.max(40, Math.round(g.at.y + dy));
      planner.update((d) => placeStation(d, at.id, { x, y }));
    },
    onPointerUp: () => (grip.current = null),
    onPointerCancel: () => (grip.current = null),
  });
}

function Zoom(props: {
  scale: number;
  set: (scale: number) => void;
  reset: () => void;
}) {
  const { scale, set, reset } = props;
  const step = (by: number) => () =>
    set(Math.min(1.4, Math.max(0.5, Math.round((scale + by) * 10) / 10)));
  return (
    <div className="map-zoom" role="group" aria-label="Kartengröße">
      <button aria-label="Verkleinern" onClick={step(-0.1)}>
        −
      </button>
      <span>{Math.round(scale * 100)} %</span>
      <button aria-label="Vergrößern" onClick={step(0.1)}>
        +
      </button>
      <button onClick={reset}>Ansicht zurücksetzen</button>
    </div>
  );
}

function extent(stations: StationNode[], place: Place) {
  const width = Math.max(...stations.map((s) => s.x)) + MARGIN;
  const height =
    Math.max(...stations.map((s) => s.y + place(s.id).height / 2)) + 20;
  return { width, height };
}

function placeOf(planner: Planner) {
  const { stations } = planner.analysis.network;
  const nodes = new Map(
    stations.map((s, i) => {
      const { local } = planner.stations[i];
      const rows = rowsAt(planner.draft.sites, s.id, local);
      return [s.id, { x: s.x, y: s.y, height: cardHeight(rows) }];
    }),
  );
  return (id: string) => nodes.get(id)!;
}

function Canvas(props: Props & { view: Point & { scale: number } }) {
  const { planner, start, target, view } = props;
  const move = useStationMove(planner, view.scale);
  const place = placeOf(planner);
  const { width, height } = extent(planner.analysis.network.stations, place);
  const transform = `translate(${view.x}px, ${view.y}px) scale(${view.scale})`;
  return (
    <div className="map-canvas" style={{ width, height, transform }}>
      <MapLines planner={planner} place={place} size={[width, height]} />
      {planner.stations.map((load) => (
        <StationCard
          key={load.station.id}
          {...{ planner, load, start, target }}
          height={place(load.station.id).height}
          grip={move(load.station)}
        />
      ))}
    </div>
  );
}

export function NetworkMap(props: Props) {
  const { frame, view, zoom, reset, panning, handlers } = useMapView();
  return (
    <div className="map-frame">
      <div
        ref={frame}
        className={`map-view ${panning ? 'is-panning' : ''}`}
        {...handlers}
      >
        <Canvas {...props} view={view} />
      </div>
      <Zoom scale={view.scale} set={zoom} reset={reset} />
      <MapLegend />
    </div>
  );
}
