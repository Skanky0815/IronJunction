import { drawTailStudy } from './asset-lab-tail-signals';
import { drawWireStudy } from './asset-lab-wire-study';
import {
  drawMechanicalDriveStudy,
  drawSimpleTurnoutStudy,
} from './asset-lab-mechanical-drive';
import { drawTrackStudy } from './asset-lab-track-study';
import { createClearanceMarker } from '../rendering/clearance-marker-drawing';
import type { StretcherSide } from '../rendering/tracks/stretcher-model';
import { createSleeperStudy } from '../rendering/tracks/sleeper-drawing';
import { createBufferStop } from '../rendering/buffer-stop-drawing';
import { createQuarry } from '../rendering/quarry-drawing';
import type { QuarryVariant } from '../rendering/quarry-model';
import { createSawmill } from '../rendering/sawmill-drawing';
import type { SawmillVariant } from '../rendering/sawmill-model';
import { drawWoodlandFloor } from '../rendering/woodland-floor';
import { createBlockPost } from '../rendering/block-post-drawing';
import { createSignalBox } from '../rendering/signal-box-drawing';
import type { SignalBoxVariant } from '../rendering/signal-box-layout';
import type { BlockPostVariant } from '../rendering/block-post-model';
import {
  createVegetationModel,
  VEGETATION_VARIANTS,
} from '../rendering/vegetation-model';
import { createSwitchLanternPreview } from '../rendering/switch-lantern-drawing';
import { createDistantPreview } from '../rendering/distant-signal-drawing';
import { createSemaphorePreview } from '../rendering/semaphore-drawing';
import { createFlowerBox } from '../rendering/flower-box';
import type { FlowerColor } from '../rendering/flower-box';
import { createStationBuilding } from '../rendering/station-drawing';
import { drawDepotBuilding } from './asset-lab-depot';
import { drawSlipStudy } from './asset-lab-junctions';
import type { StationVariant } from '../rendering/station-model';
import { createGroundSignalPreview } from '../rendering/ground-signal-preview';
import { signalDisplayYaw } from '../rendering/signal-placement';
import { createPlatformObject } from '../rendering/platform-drawing';
import type { PlatformKind } from '../rendering/platform-model';
import { point } from '../rendering/modular/assembly';
import { drawBoardObject } from './asset-lab-boards';
import { drawGroundObject } from './asset-lab-ground';
import type { LabPreviewState } from './asset-lab-state';
import { Container, Graphics } from 'pixi.js';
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
const world = createWorld();
type ObjectSpec = NonNullable<Definition['object']>;
const MODULAR_TYPES: ObjectSpec['type'][] = [
  'blockPost',
  'signalBox',
  'sawmill',
  'quarry',
  'engineShed',
  'waterTower',
];
export function drawLabObject(
  car: Container,
  view: LabView,
  spec: ObjectSpec,
  preview: LabPreviewState,
  angle = 0,
  driveSide: StretcherSide = 'left',
) {
  if (MODULAR_TYPES.includes(spec.type))
    return drawModularBuilding(car, spec, angle, view);
  if (['sleeper', 'flowers', 'bed', 'tail'].includes(spec.type))
    return drawFurnishing(car, spec, angle, view);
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
    return drawTurnout(car, spec, preview, angle, view, driveSide);
  if (spec.type === 'switch')
    return drawLantern(car, spec.variant, preview, angle, view);
  if (spec.type === 'tree' || spec.type === 'forest')
    drawNature(car, spec.variant, angle);
}
function drawFurnishing(
  car: Container,
  spec: ObjectSpec,
  angle: number,
  view: LabView,
) {
  if (spec.type === 'tail')
    return drawTailStudy(car, spec.variant, angle, {
      ...view.coalMaterials,
      ...view.platformMaterials,
    });
  if (spec.type === 'bed') return drawTrackStudy(car, spec, angle, view);
  return spec.type === 'sleeper'
    ? drawSleeper(car, spec.variant, angle, view)
    : drawFlowers(car, spec.variant, angle, view);
}
function drawModularBuilding(
  car: Container,
  spec: ObjectSpec,
  angle: number,
  view: LabView,
) {
  const materials = { ...view.coalMaterials, ...view.platformMaterials };
  if (spec.type === 'engineShed' || spec.type === 'waterTower')
    return drawDepotBuilding(car, spec, angle, materials);
  const drawing =
    spec.type === 'quarry'
      ? createQuarry(spec.variant as QuarryVariant, materials, angle)
      : spec.type === 'sawmill'
        ? createSawmill(spec.variant as SawmillVariant, materials, angle)
        : spec.type === 'signalBox'
          ? createSignalBox(spec.variant as SignalBoxVariant, materials, angle)
          : createBlockPost(spec.variant as BlockPostVariant, materials, angle);
  car.label = drawing.label;
  car.addChild(drawing);
}
function drawNature(car: Container, variant: string, angle: number) {
  const item = VEGETATION_VARIANTS[variant];
  if (!item) return;
  if (item.kind === 'forest') {
    const floor = new Graphics();
    drawWoodlandFloor(floor, 0, 0, 1, angle);
    car.addChild(floor);
  }
  car.addChild(createVegetationModel(item.kind, angle));
}
function drawSignal(
  car: Container,
  variant: string,
  preview: LabPreviewState,
  angle: number,
  view: LabView,
) {
  if (variant === 'distant') return drawDistantDraft(car, preview, angle, view);
  if (variant.startsWith('semaphore'))
    return drawSemaphoreDraft(car, variant, preview, angle, view);
  if (variant.startsWith('ground'))
    return drawGroundPreview(car, variant, preview, angle, view);
  const signal = world.network.signals.find((s) => s.kind === variant)!;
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
const FLAT_MARKER = { mirrored: false, facing: false };
function drawMarker(
  car: Container,
  kind: string,
  angle: number,
  view: LabView,
) {
  if (kind === 'clearance') {
    car.addChild(createClearanceMarker(angle));
    return;
  }
  if (kind.startsWith('bufferStop')) {
    car.addChild(
      createBufferStop(angle, view.coalMaterials, kind !== 'bufferStopBare'),
    );
    return;
  }
  const marker = world.network.stopMarkers.find((m) => m.kind === kind)!;
  car.addChild(
    createStopMarkerObject(
      {
        ...stopMarkerPlacement(world.network, marker),
        ground: { x: 0, y: 0 },
        yaw: angle,
        ...FLAT_MARKER,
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
function drawTurnout(
  car: Container,
  spec: ObjectSpec,
  preview: LabPreviewState,
  angle: number,
  view: LabView,
  driveSide: StretcherSide,
) {
  const id = spec.variant,
    branch = preview.value === 'branch';
  if (id.startsWith('wire-'))
    return drawWireStudy(car, id, preview, angle, view);
  if (id.startsWith('drive-'))
    return drawMechanicalDriveStudy(car, id, preview, angle, view);
  if (id.startsWith('slip-'))
    return drawSlipStudy(car, id, preview, angle, view);
  if (id.startsWith('study-'))
    return drawSimpleTurnoutStudy(car, id, preview, angle, view, driveSide);
  drawLegacyTurnout(car, id, branch);
}
function drawLegacyTurnout(car: Container, id: string, branch: boolean) {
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
function drawLantern(
  car: Container,
  variant: string,
  preview: LabPreviewState,
  angle: number,
  view: LabView,
) {
  const drawing = createSwitchLanternPreview(
    variant.endsWith('left') ? -1 : 1,
    preview.value === 'branch',
    preview.elapsed,
    angle - Math.PI / 8,
    { ...view.coalMaterials, ...view.platformMaterials },
    variant.startsWith('hand-') ? 1 : false,
  );
  car.label = drawing.label;
  car.addChild(drawing);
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
    signalDisplayYaw(angle),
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
    signalDisplayYaw(angle),
    view.coalMaterials,
  );
  car.label = drawing.label;
  car.addChild(drawing);
}

function drawDistantDraft(
  car: Container,
  preview: LabPreviewState,
  angle: number,
  view: LabView,
) {
  const drawing = createDistantPreview(
    preview.value !== 'halt',
    preview.elapsed,
    signalDisplayYaw(angle),
    view.coalMaterials,
  );
  car.label = drawing.label;
  car.addChild(drawing);
}

function drawSleeper(
  car: Container,
  variant: string,
  angle: number,
  view: LabView,
) {
  car.addChild(
    createSleeperStudy(variant, angle, {
      ...view.coalMaterials,
      ...view.platformMaterials,
    }),
  );
}
