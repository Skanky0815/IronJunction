import { createSemaphorePreview } from '../rendering/semaphore-drawing';
import { createFlowerBox } from '../rendering/flower-box';
import type { FlowerColor } from '../rendering/flower-box';
import { createStationBuilding } from '../rendering/station-drawing';
import type { StationVariant } from '../rendering/station-model';
import { createGroundSignalPreview } from '../rendering/ground-signal-preview';
import { boardDisplayYaw } from '../rendering/static-board-model';
import { createPlatformObject } from '../rendering/platform-drawing';
import type { PlatformKind } from '../rendering/platform-model';
import { point } from '../rendering/modular/assembly';
import { drawBoardObject } from './asset-lab-boards';
import { drawGroundObject } from './asset-lab-ground';
import type { LabPreviewState } from './asset-lab-state';
import { Container, Graphics, Sprite } from 'pixi.js';
import type { LabView } from './asset-lab-drawing';
import type { Definition } from './asset-lab-catalogue';
import { createWorld } from '../simulation/world';
import { emptyNetwork } from '../simulation/world-network';
import { composite, line, circularArc, sample } from '../simulation/geometry';
import { createSignalPreview } from '../rendering/signals';
import {
  createStopMarkerObject,
  stopMarkerPlacement,
} from '../rendering/stop-markers';
import { drawTrackwork, drawTongues } from '../rendering/tracks/trackwork';
import { drawSwitchIndicators } from '../rendering/world-view-overlays';
import { addTreeArtwork, TREE_DIAMETERS } from '../rendering/tree-art';
import type { TreeKind } from '../rendering/tree-art';
const world = createWorld();
type ObjectSpec = NonNullable<Definition['object']>;
export function drawLabObject(
  car: Container,
  view: LabView,
  spec: ObjectSpec,
  preview: LabPreviewState,
  angle = 0,
) {
  if (spec.type === 'flowers')
    return drawFlowers(car, spec.variant, angle, view);
  if (spec.type === 'station')
    return drawStation(car, spec.variant, angle, view, preview);
  if (spec.type === 'platform')
    return drawPlatform(car, spec.variant, preview, angle, view);
  if (spec.type === 'board')
    return drawBoardObject(car, spec.variant, angle, view.coalMaterials);
  if (spec.type === 'ground') return drawGroundObject(car, spec.variant);
  if (spec.type === 'signal')
    return drawSignal(car, spec.variant, preview, angle, view);
  if (spec.type === 'marker') return drawMarker(car, spec.variant, angle, view);
  if (spec.type === 'track') return drawTrack(car, spec.variant);
  if (spec.type === 'turnout')
    return drawTurnout(car, spec.variant, preview.value === 'branch');
  if (spec.type === 'switch')
    return drawLantern(car, spec.variant, preview.value === 'branch');
  if (spec.type === 'tree') return drawTree(car, view, spec.variant);
  drawForest(car, view, spec.variant);
}
function drawForest(car: Container, view: LabView, variant: string) {
  const texture = view.forests[variant as keyof typeof view.forests];
  if (!texture) return;
  const sprite = new Sprite(texture);
  sprite.anchor.set(0.5);
  sprite.width = variant === 'spruce' ? 42 : 50;
  sprite.scale.y = sprite.scale.x;
  car.addChild(sprite);
}
function drawSignal(
  car: Container,
  variant: string,
  preview: LabPreviewState,
  angle: number,
  view: LabView,
) {
  if (variant.startsWith('semaphore'))
    return drawSemaphoreDraft(car, variant, preview, angle, view);
  if (variant.startsWith('ground'))
    return drawGroundPreview(car, variant, preview, angle, view);
  const signal = world.network.signals.find((s) =>
    variant.startsWith('semaphore')
      ? s.kind === 'semaphore' && (s.arms ?? 2) === Number(variant.slice(-1))
      : s.kind === variant,
  )!;
  const aspect =
    preview.value === 'proceed' || preview.value === 'diverging'
      ? preview.value
      : 'halt';
  const transition =
    preview.elapsed === null
      ? undefined
      : {
          from: aspect === 'halt' ? ('proceed' as const) : ('halt' as const),
          progress: preview.elapsed,
        };
  car.addChild(createSignalPreview(signal, aspect, transition));
}
function drawMarker(
  car: Container,
  kind: string,
  angle: number,
  view: LabView,
) {
  const marker = world.network.stopMarkers.find((m) => m.kind === kind)!;
  car.addChild(
    createStopMarkerObject(
      {
        ...stopMarkerPlacement(world.network, marker),
        ground: { x: 0, y: 0 },
        yaw: angle,
        mirrored: false,
        trackAngle: angle - Math.PI / 2,
      },
      view.coalMaterials,
    ),
  );
}
function drawTrack(car: Container, variant: string) {
  const n = emptyNetwork(),
    g = new Graphics();
  const shape =
    variant === 'straight'
      ? [line({ x: -10, y: 0 }, { x: 10, y: 0 })]
      : circularArc({ x: 0, y: 200 }, 200, -Math.PI / 2 - 0.075, 0.15);
  n.edges.lab = {
    id: 'lab',
    name: 'Grafikvorschau',
    from: 'a',
    to: 'b',
    geometry: composite(shape),
    speedLimit: 2,
  };
  n.nodes = {
    a: { id: 'a', point: sample(n.edges.lab.geometry, 0) },
    b: {
      id: 'b',
      point: sample(n.edges.lab.geometry, n.edges.lab.geometry.length),
    },
  };
  drawTrackwork(n, g);
  car.addChild(g);
}
function drawTurnout(car: Container, id: string, branch: boolean) {
  const original = world.network.switches.find((sw) => sw.id === id)!;
  const sw = { ...original, active: original.branches[branch ? 1 : 0] };
  const n = {
    ...world.network,
    switches: [sw],
    edges: Object.fromEntries(
      [sw.stem, ...sw.branches].map((e) => [e, world.network.edges[e]]),
    ),
    crossings: [],
  };
  const g = new Graphics();
  drawTrackwork(n, g);
  drawTongues({ ...world, network: n }, g, null);
  const p = n.nodes[sw.nodeId].point;
  g.position.set(-p.x, -p.y);
  const mask = new Graphics().rect(-25, -15, 50, 30).fill(0xffffff);
  car.addChild(g, mask);
  g.mask = mask;
}
function drawLantern(car: Container, variant: string, branch: boolean) {
  const sw = world.network.switches.find(
    (sw) =>
      world.network.turnouts.find((t) => t.switchId === sw.id)?.side ===
      (variant === 'left' ? -1 : 1),
  )!;
  const active = { ...sw, active: sw.branches[branch ? 1 : 0] };
  const g = new Graphics(),
    s = { ...world, network: { ...world.network, switches: [active] } };
  drawSwitchIndicators({ g, s });
  const p = s.network.nodes[sw.nodeId].point;
  g.position.set(-p.x, -p.y + 5);
  car.addChild(g);
}

function drawTree(car: Container, view: LabView, variant: string) {
  if (!variant.endsWith('-top')) {
    addTreeArtwork(car, view.trees, variant as TreeKind, 0, 0, 1);
    return;
  }
  const kind = variant.slice(0, -4) as TreeKind,
    texture = view.topTrees[kind];
  if (!texture) return;
  const sprite = new Sprite(texture);
  sprite.anchor.set(0.5);
  sprite.scale.set(
    TREE_DIAMETERS[kind] / Math.max(texture.width, texture.height),
  );
  car.addChild(sprite);
}

function drawGroundPreview(
  car: Container,
  variant: string,
  preview: LabPreviewState,
  angle: number,
  view: LabView,
) {
  const drawing = createGroundSignalPreview(
    variant === 'groundLow' ? 'low' : 'mast',
    preview.value !== 'halt',
    preview.elapsed,
    boardDisplayYaw(angle),
    Math.cos(angle) >= 0,
    view.coalMaterials,
  );
  car.label = drawing.label;
  car.addChild(drawing);
}

function drawPlatform(
  car: Container,
  variant: string,
  preview: LabPreviewState,
  angle: number,
  view: LabView,
) {
  const kind = variant as PlatformKind;
  const z = ['bench', 'lamp', 'hut'].includes(kind) ? 0.38 : 0;
  const object = createPlatformObject(
    { kind, origin: point(0, 0, z), angle, lit: preview.value === 'on' },
    { ...view.coalMaterials, ...view.platformMaterials },
  );
  car.label = object.label;
  car.addChild(object);
}

function drawStation(
  car: Container,
  variant: string,
  angle: number,
  view: LabView,
  preview: LabPreviewState,
) {
  const drawing = createStationBuilding(
    variant as StationVariant,
    { ...view.coalMaterials, ...view.platformMaterials },
    angle,
    point(),
    { porch: preview.value === 'on' },
  );
  car.label = drawing.label;
  car.addChild(drawing);
}

function drawFlowers(
  car: Container,
  variant: string,
  angle: number,
  view: LabView,
) {
  const drawing = createFlowerBox(variant as FlowerColor, angle, {
    ...view.coalMaterials,
    ...view.platformMaterials,
  });
  car.label = drawing.label;
  car.addChild(drawing);
}

function drawSemaphoreDraft(
  car: Container,
  variant: string,
  preview: LabPreviewState,
  angle: number,
  view: LabView,
) {
  const drawing = createSemaphorePreview(
    variant === 'semaphore1' ? 1 : 2,
    preview.value === 'proceed' || preview.value === 'diverging'
      ? preview.value
      : 'halt',
    preview.elapsed,
    boardDisplayYaw(angle),
    Math.cos(angle) >= 0,
    view.coalMaterials,
  );
  car.label = drawing.label;
  car.addChild(drawing);
}
