import { createWireTransmission } from './wire-transmission-drawing';
import { createStudyLantern } from './turnout-study-lantern';
import { createMechanicalDrive } from './mechanical-drive-drawing';
import { TRACK_RAIL_HEIGHT } from '../track-style';
import { createClearanceMarker } from '../clearance-marker-drawing';
import { clearanceMarker } from '../../simulation/trackwork';
import type { StretcherSide } from './stretcher-model';
import type { Network } from '../../shared/types';
import type { Vec3 } from '../modular/assembly';
import { Graphics, Container } from '../scene';
import { ModelLayer } from '../model-layer';
import type { MaterialPalette } from '../coal-materials';
import { placeAssembly, point, transform } from '../modular/assembly';
import { paintAssemblyInOrder } from '../modular/drawing';
import { STRETCHER_HEIGHT } from './stretcher-model';
import { drawStudyTongues, drawStudyStretcher } from './tongue-drawing';
import { turnoutStudyNetwork } from './turnout-study-network';
import { turnoutSleeperPlan } from './turnout-sleeper-plan';
import { sleeperTimber } from './sleeper-model';
import { drawTrackRails, STUDY_RAIL_COLORS } from './trackwork';

export function createTurnoutStudy(
  side: 1 | -1,
  yaw: number,
  branch: boolean,
  materials: MaterialPalette,
  elapsed: number | null = null,
  driveSide: StretcherSide = 'left',
) {
  const network = turnoutStudyNetwork(side, branch);
  const root = new Container({ label: `turnout-study:${side}` });
  const rails = new Graphics(),
    rod = new Graphics(),
    wood = new ModelLayer();
  const pivot = point(17, side * 1.5);
  drawStudyWood(wood, network, pivot, yaw, materials);
  drawStudyStretcher(network, rod, elapsed, driveSide);
  drawTrackRails(network, rails, STUDY_RAIL_COLORS, true);
  drawStudyTongues(network, rails, STUDY_RAIL_COLORS, elapsed);
  positionStudyRails(rod, rails, pivot, yaw);
  root.addChild(wood, rod, rails);
  addStudyEquipment(
    root,
    network,
    { pivot, yaw, side: driveSide, elapsed },
    materials,
  );
  return root;
}

function drawStudyWood(
  wood: ModelLayer,
  network: Network,
  pivot: Vec3,
  yaw: number,
  materials: MaterialPalette,
) {
  const parts = studyTimbers(network, pivot, yaw);
  const placed = placeAssembly(
    {
      id: 'turnout-sleepers',
      parts,
    },
    {},
  );
  paintAssemblyInOrder(
    wood,
    placed.sort((a, b) => a.position.y - b.position.y),
    materials,
  );
}

function studyTimbers(network: Network, pivot: Vec3, yaw: number) {
  return turnoutSleeperPlan(network).map((s) => ({
    ...sleeperTimber(s.id, 0, s.low, s.high, s.seats, s.sliding),
    origin: transform(
      point(s.point.x - pivot.x, s.point.y - pivot.y),
      point(),
      yaw,
    ),
    yaw: s.yaw + yaw,
  }));
}

function addClearanceMarker(
  root: Container,
  n: Network,
  pivot: Vec3,
  yaw: number,
) {
  const p = clearanceMarker(n, n.switches[0].id);
  const marker = createClearanceMarker(yaw + p.angle);
  const at = transform(point(p.x - pivot.x, p.y - pivot.y), point(), yaw);
  marker.position.set(at.x, at.y);
  root.addChild(marker);
}

function addStudyEquipment(
  root: Container,
  n: Network,
  view: {
    pivot: Vec3;
    yaw: number;
    side: StretcherSide;
    elapsed: number | null;
  },
  materials: MaterialPalette,
) {
  addClearanceMarker(root, n, view.pivot, view.yaw);
  root.addChild(createWireTransmission(n, n.switches[0], view, materials));
  root.addChild(createMechanicalDrive(n, n.switches[0], view, materials));
  root.addChild(createStudyLantern(n, view, materials));
}

function positionStudyRails(
  rod: Graphics,
  rails: Graphics,
  pivot: Vec3,
  yaw: number,
) {
  const offset = transform(point(-pivot.x, -pivot.y), point(), yaw);
  for (const [g, height] of [
    [rod, STRETCHER_HEIGHT],
    [rails, TRACK_RAIL_HEIGHT],
  ] as const) {
    g.rotation = yaw;
    g.position.set(offset.x, offset.y - height * 0.55);
  }
}
