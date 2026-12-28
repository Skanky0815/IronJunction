import { useRef, type PointerEvent } from 'react';
import { placeRegion, placeStation } from './draft';
import { cardHeight, rowsAt } from './map-geometry';
import { MapLegend } from './MapLegend';
import { MapLines, type Place } from './MapLines';
import type { Point } from './model';
import {
  BORDER_ROWS,
  BorderCard,
  REGION_ROWS,
  RegionCard,
} from './RegionCards';
import { RegionBar } from './RegionBar';
import type { SceneNode } from './regions';
import { StationCard } from './StationCard';
import { MIN_SCALE, useMapView, type Extent } from './use-map-view';
import type { StartDrag } from './use-drag';
import type { Planner } from './use-planner';

const MARGIN = 100;
const SLIP = 6;

type Props = {
  planner: Planner;
  start: StartDrag;
  target: string | null;
};

function put(planner: Planner, { id, region }: SceneNode, to: Point) {
  const x = Math.max(MARGIN, Math.round(to.x));
  const y = Math.max(40, Math.round(to.y));
  const place = region ? placeRegion : placeStation;
  planner.update((d) => place(d, id, { x, y }));
}

function useStationMove(planner: Planner, scale: number) {
  const grip = useRef<{
    x: number;
    y: number;
    at: SceneNode;
    moved?: boolean;
  } | null>(null);
  return (at: SceneNode) => ({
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
      g.moved ||= Math.hypot(dx, dy) * scale >= SLIP;
      if (!g.moved) return;
      put(planner, g.at, { x: g.at.x + dx, y: g.at.y + dy });
    },
    onPointerUp: () => {
      if (at.region && grip.current && !grip.current.moved)
        planner.openRegion(at.id);
      grip.current = null;
    },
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
    set(Math.min(1.4, Math.max(MIN_SCALE, Math.round((scale + by) * 10) / 10)));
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

function extent(nodes: SceneNode[], place: Place): Extent {
  const width = Math.max(0, ...nodes.map((s) => s.x)) + MARGIN;
  const bottom = nodes.map((s) => s.y + place(s.id).height / 2);
  return { width, height: Math.max(0, ...bottom) + 20 };
}

function rowsOf(planner: Planner, { id, load, region, border }: SceneNode) {
  if (border) return BORDER_ROWS;
  if (region) return REGION_ROWS;
  return rowsAt(planner.draft.sites, id, load?.local ?? 0);
}

function placeOf(planner: Planner) {
  const { nodes, nodeOf } = planner.scene;
  const places = new Map(
    nodes.map((n) => {
      const height = cardHeight(rowsOf(planner, n));
      return [n.id, { x: n.x, y: n.y, height }];
    }),
  );
  return (station: string) => places.get(nodeOf(station))!;
}

type CardProps = Props & { node: SceneNode; place: Place; scale: number };

function Card(props: CardProps) {
  const { planner, start, target, node, place, scale } = props;
  const grip = useStationMove(planner, scale)(node);
  const { height } = place(node.id);
  const { load, region } = node;
  const card = { planner, node, height, target: target === node.id };
  if (node.border) return <BorderCard {...card} />;
  if (region) return <RegionCard {...card} {...{ region, grip }} />;
  if (!load) return null;
  return <StationCard {...{ planner, load, start, target, height, grip }} />;
}

function Canvas(props: Props & { view: Point & { scale: number } }) {
  const { planner, view } = props;
  const { nodes } = planner.scene;
  const place = placeOf(planner);
  const { width, height } = extent(nodes, place);
  const transform = `translate(${view.x}px, ${view.y}px) scale(${view.scale})`;
  return (
    <div className="map-canvas" style={{ width, height, transform }}>
      <MapLines planner={planner} place={place} size={[width, height]} />
      {nodes.map((node) => (
        <Card
          key={node.id}
          {...props}
          {...{ node, place }}
          scale={view.scale}
        />
      ))}
    </div>
  );
}

export function NetworkMap(props: Props) {
  const { planner } = props;
  const size = extent(planner.scene.nodes, placeOf(planner));
  const whole = !!planner.draft.regions;
  const { frame, view, zoom, reset, panning, handlers } = useMapView(
    size,
    whole,
  );
  return (
    <div className="map-frame">
      <RegionBar planner={planner} />
      <div
        ref={frame}
        className={`map-view ${panning ? 'is-panning' : ''}`}
        {...handlers}
      >
        <Canvas {...props} view={view} />
      </div>
      <Zoom scale={view.scale} set={zoom} reset={reset} />
      <MapLegend planned={!!planner.draft.standalone} />
    </div>
  );
}
