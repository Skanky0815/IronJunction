import { signalName } from '../shared/signal-labels';
import { switchLabel } from '../shared/switch-labels';
import type { LoadingSite, Network, Switch } from '../shared/types';
import {
  turnoutDriveSide,
  turnoutEquipmentAnchors,
} from './tracks/turnout-anchors';
import { bedHeight } from './tracks/track3d/track3d-bed-height';
import { loadingZone, hasLoadingSite } from '../simulation/loading-zones';
import { sample } from '../simulation/geometry';
import { switchPoint } from '../simulation/interlocking-order';
import { toScreenAt } from './camera-transform';
import { signalLift, signalPoint } from './signal-placement';
import { RAIL_LEVEL } from './track-style';
import type { CameraView, WorldContext } from './world-view-types';

export type EquipmentPlate = {
  id: string;
  kind: 'signal' | 'switch' | 'loading';
  text: string;
  anchor: { x: number; y: number; z: number };
};

const LOADING_SITES: Record<LoadingSite, string> = {
  k1: 'K1 · Seefisch Süd',
  k1a: 'K1 · Seefisch Nord',
  f1: 'F1 · Schnittholz Süd',
  f1a: 'F1 · Schnittholz Nord',
  f2: 'F2 · Kartoffeln',
  k2: 'K2 · Kohle',
  k3: 'K3 · Kohle',
  l1: 'L1 · Stückgut',
  g4: 'G4 · Ladehof',
  loading: 'Holzplatz · Rundholz',
  kwCoal: 'Ladestraße · Kohle',
  kwRamp: 'Laderampe · Kleinwalde',
  saw: 'Ladestelle · Schnittholz',
  sawLogs: 'Ladestelle · Rundholz',
  mine: 'Ladestelle · Schotterwerk',
  goodsShed: 'Ladestelle · Güterschuppen',
  coal: 'Entladestelle · Bw-Kohle',
};

export const LOADING_PLATE_OFFSET = 3;

function loadingPlates(n: Network): EquipmentPlate[] {
  return (Object.keys(LOADING_SITES) as LoadingSite[])
    .filter((site) => hasLoadingSite(n, site))
    .map((site) => {
      const zone = loadingZone(n, site),
        p = sample(n.edges[site].geometry, (zone.low + zone.high) / 2),
        side = (zone.side || 0) * LOADING_PLATE_OFFSET;
      return {
        id: site,
        kind: 'loading' as const,
        text: LOADING_SITES[site],
        anchor: {
          x: p.x - Math.sin(p.angle) * side,
          y: p.y + Math.cos(p.angle) * side,
          z: RAIL_LEVEL,
        },
      };
    });
}

const MAST_TOP = { semaphore: 7.2, ground: 1.4, distant: 3.2 };
const SWITCH_LIFT = 1.2;
const DRIVE_LIFT = 0.9;

function switchPlateAnchor(n: Network, sw: Switch) {
  if (sw.hand) return { ...switchPoint(n, sw), z: RAIL_LEVEL + SWITCH_LIFT };
  const drive = turnoutEquipmentAnchors(n, sw, turnoutDriveSide(n, sw)).drive;
  return { x: drive.x, y: drive.y, z: bedHeight(n, drive) + DRIVE_LIFT };
}

export function equipmentNameplates(n: Network): EquipmentPlate[] {
  return [
    ...n.signals
      .filter((s) => s.kind !== 'distant')
      .map((s) => ({
        id: s.id,
        kind: 'signal' as const,
        text: signalName(n, s.id),
        anchor: {
          ...signalPoint(n, s),
          z: signalLift(n, s) + MAST_TOP[s.kind],
        },
      })),
    ...n.switches.map((sw) => ({
      id: sw.id,
      kind: 'switch' as const,
      text: switchLabel(n, sw.id),
      anchor: switchPlateAnchor(n, sw),
    })),
    ...loadingPlates(n),
  ];
}

const cache = new WeakMap<Network, EquipmentPlate[]>();
export function platesOf(n: Network) {
  let plates = cache.get(n);
  if (!plates) cache.set(n, (plates = equipmentNameplates(n)));
  return plates;
}

type Placed = { x: number; y: number; w: number };
const ROW = 14;

function clear(spot: Placed, taken: Placed[]) {
  return taken.every(
    (t) =>
      Math.abs(t.x - spot.x) * 2 >= t.w + spot.w ||
      Math.abs(t.y - spot.y) >= ROW,
  );
}

export function declutter(spots: Placed[]) {
  const order = spots.map((_, i) => i).sort((a, b) => spots[a].y - spots[b].y);
  const taken: Placed[] = [];
  const result = spots.map((s) => ({ ...s }));
  for (const i of order) {
    const spot = result[i];
    while (!clear(spot, taken)) spot.y += ROW;
    taken.push(spot);
  }
  return result;
}

const views = new WeakMap<HTMLDivElement, CameraView>();

export function placeEquipmentPlates(ctx: WorldContext, view: CameraView) {
  const layer = ctx.plates.equipment.current;
  if (!layer) return;
  views.set(layer, view);
  if (ctx.props.current.showNumbers)
    positionEquipmentPlates(layer, platesOf(ctx.network));
}

export function positionEquipmentPlates(
  layer: HTMLDivElement,
  plates: EquipmentPlate[],
) {
  const view = views.get(layer);
  if (!view) return;
  const elements = Array.from(layer.children) as HTMLElement[];
  const spots = elements.map((element, index) => {
    const plate = plates[index];
    const q = plate ? toScreenAt(view, plate.anchor) : { x: -999, y: -999 };
    return { ...q, w: element.offsetWidth + 2 };
  });
  declutter(spots).forEach((q, i) => {
    elements[i].style.transform =
      `translate(${q.x}px,${q.y}px) translate(-50%,-100%)`;
  });
}
