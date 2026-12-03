import { switchLanternHead } from './switch-lantern-placement';
import {
  clickHandSwitch,
  hoverHandSwitch,
} from './world-view-hand-switch-pointer';
import { clickCoaling, hoverCoaling } from './world-view-coal-pointer';
import { clickCoupler, hoverCoupler } from './world-view-couplers';
import { vehiclePartPoses } from '../simulation/vehicle-part-poses';
import { containsPartArtwork } from './vehicle-part-art';
import { clickWaterCrane, hoverWaterCrane } from './world-view-crane-pointer';
import type { GameState, Point, Selection } from '../shared/types';
import { nearest } from '../simulation/geometry';
import { vehiclePoses } from '../simulation/track';
import { signalHeadPoint } from './signals';
import { INDUSTRY_AREAS, NEIGHBOUR_LABELS } from './industry-areas';
import { containsVehicleArtwork, vehicleArtKey } from './vehicle-art-layout';
import type { Camera } from './world-view-camera';
import type { WorldContext } from './world-view-types';

type DragStart = { x: number; y: number; tx: number; ty: number };
type Drag = { down: DragStart | null; dragged: boolean };
type Picker = (s: GameState, p: Point, scale: number) => Selection;

export function attachPointerInput(ctx: WorldContext, camera: Camera) {
  const { app } = ctx;
  const { view } = camera;
  const drag: Drag = { down: null, dragged: false };
  app.canvas.addEventListener('pointerdown', (e: PointerEvent) => {
    drag.down = { x: e.clientX, y: e.clientY, tx: view.tx, ty: view.ty };
    drag.dragged = false;
    app.canvas.setPointerCapture(e.pointerId);
  });
  app.canvas.addEventListener('pointermove', (e: PointerEvent) => {
    dragCamera(drag, camera, e);
    if (!drag.dragged) {
      hoverWaterCrane(ctx, camera, e);
      hoverCoaling(ctx, camera, e);
      hoverCoupler(ctx, camera, e);
      hoverHandSwitch(ctx, camera, e);
    }
  });
  app.canvas.addEventListener('pointerup', (e: PointerEvent) => {
    if (!drag.down) return;
    drag.down = null;
    if (!drag.dragged) click(ctx, camera, e);
  });
  app.canvas.addEventListener('pointercancel', () => {
    drag.down = null;
  });
  attachWheelZoom(ctx, camera);
  app.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
}

function dragCamera(drag: Drag, camera: Camera, e: PointerEvent) {
  const { down } = drag;
  if (!down) return;
  const dx = e.clientX - down.x,
    dy = e.clientY - down.y;
  if (Math.hypot(dx, dy) > 4) drag.dragged = true;
  if (!drag.dragged) return;
  camera.follow.set(null);
  camera.view.tx = down.tx + dx;
  camera.view.ty = down.ty + dy;
  camera.apply();
}

function attachWheelZoom({ app, element }: WorldContext, camera: Camera) {
  const wheel = (e: WheelEvent) => {
    e.preventDefault();
    const rect = element.getBoundingClientRect();
    camera.zoom(
      Math.exp(-e.deltaY * 0.001),
      e.clientX - rect.left,
      e.clientY - rect.top,
    );
  };
  app.canvas.addEventListener('wheel', wheel, { passive: false });
}

function click(ctx: WorldContext, camera: Camera, e: PointerEvent) {
  const { view } = camera;
  const { scale, tx, ty } = view;
  const rect = ctx.element.getBoundingClientRect(),
    p = {
      x: (e.clientX - rect.left - tx) / scale,
      y: (e.clientY - rect.top - ty) / scale,
    };
  const props = ctx.props.current,
    s = props.state;
  if (props.mode === 'pick') return clickPick(ctx, p, scale);
  if (clickCoupler(ctx, p, scale)) return;
  if (e.button === 0 && clickHandSwitch(ctx, p, scale))
    return camera.follow.set(null);
  if (clickWaterCrane(ctx, p, scale) || clickCoaling(ctx, p)) return;
  if (clickDriveGoal(ctx, p, scale)) return;
  const selection = pickSelection(s, p, scale);
  camera.follow.set(selection?.kind === 'vehicle' ? selection.id : null);
  props.onSelect(selection);
}

function clickDriveGoal(ctx: WorldContext, p: Point, scale: number) {
  const props = ctx.props.current;
  if (props.mode !== 'route' || !props.consistId) return false;
  const hit = trackHit(props.state, p);
  if (hit && hit.separation < 18 / scale)
    props.onCommand({
      type: 'driveTo',
      consistId: props.consistId,
      edgeId: hit.edge.id,
      distance: hit.distance,
    });
  return true;
}

const PICK_PAD = 9;

function trackHit(s: GameState, p: Point) {
  return Object.values(s.network.edges)
    .map((edge) => ({ edge, ...nearest(edge.geometry, p) }))
    .sort((a, b) => a.separation - b.separation)[0];
}

function clickPick(ctx: WorldContext, p: Point, scale: number) {
  const { state, onPick } = ctx.props.current;
  const vehicle = pickVehicle(state, p, scale, PICK_PAD);
  if (vehicle?.kind === 'vehicle')
    return onPick?.({ kind: 'vehicle', id: vehicle.id });
  const hit = trackHit(state, p);
  if (hit && hit.separation < 18 / scale)
    onPick?.({ kind: 'track', edgeId: hit.edge.id, distance: hit.distance });
}

function pickSelection(s: GameState, p: Point, scale: number): Selection {
  for (const pick of pickers(scale)) {
    const selection = pick(s, p, scale);
    if (selection) return selection;
  }
  return null;
}

function pickers(scale: number): Picker[] {
  return [
    ...(scale >= 2
      ? [pickSignal, pickInterlocking]
      : [pickInterlocking, pickSignal]),
    pickVehicle,
    pickIndustry,
    pickCrossing,
    pickSwitch,
  ];
}

const pickInterlocking: Picker = (s, p) => {
  const box = s.network.interlockings.find(
    (b) => Math.abs(p.x - b.point.x) < 22 && Math.abs(p.y - b.point.y) < 25,
  );
  return box ? { kind: 'interlocking', id: box.id } : null;
};

const pickIndustry: Picker = (_s, p) => {
  const area = INDUSTRY_AREAS.find(
    (a) =>
      p.x >= a.x - a.w / 2 - 4 &&
      p.x <= a.x + a.w + 4 &&
      p.y >= a.y - a.h / 2 - 4 &&
      p.y <= a.y + a.h + 4,
  );
  const label = NEIGHBOUR_LABELS.find(
    (l) => Math.abs(p.x - l.x) < 50 && Math.abs(p.y - l.y) < 12,
  );
  const id = area?.id ?? label?.id;
  return id ? { kind: 'industry', id } : null;
};

const pickSignal: Picker = (s, p, scale) => {
  const signal = s.network.signals.find((signal) => {
    const q = signalHeadPoint(s.network, signal);
    return Math.hypot(q.x - p.x, q.y - p.y) < 5 / scale;
  });
  return signal ? { kind: 'signal', id: signal.id } : null;
};

function pickVehicle(
  s: GameState,
  p: Point,
  scale: number,
  pad = 3,
): Selection {
  const vehicle = vehiclePoses(s).find(
    (v) =>
      !v.offstage &&
      (s.vehicles[v.id].model === 'Preußische G 8.1'
        ? vehiclePartPoses(s, v.id).some((part) =>
            containsPartArtwork(
              s.vehicles[v.id],
              part.partId,
              part,
              p,
              pad / scale,
            ),
          )
        : vehicleArtKey(s.vehicles[v.id])
          ? containsVehicleArtwork(s.vehicles[v.id], v, p, pad / scale)
          : Math.hypot(v.x - p.x, v.y - p.y) < 12 / scale),
  );
  return vehicle ? { kind: 'vehicle', id: vehicle.id } : null;
}

const pickCrossing: Picker = (s, p, scale) => {
  const crossing = s.network.crossings.find(
    (c) =>
      Math.hypot(c.point.x - p.x, c.point.y - p.y) < 10 / scale ||
      Math.hypot(c.point.x - p.x, c.point.y - 12 - p.y) < 10 / scale,
  );
  return crossing ? { kind: 'crossing', id: crossing.id } : null;
};

const pickSwitch: Picker = (s, p, scale) => {
  const sw = s.network.switches.find((sw) => {
    const n = s.network.nodes[sw.nodeId],
      head = switchLanternHead(s.network, sw);
    return (
      Math.hypot(head.x - p.x, head.y - p.y) < 10 / scale ||
      Math.hypot(n.point.x - p.x, n.point.y - p.y) < 5 / scale
    );
  });
  return sw ? { kind: 'switch', id: sw.id } : null;
};
