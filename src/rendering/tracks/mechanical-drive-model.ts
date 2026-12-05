import type { Network, Switch } from '../../shared/types';
import { outward } from '../../simulation/trackwork';
import { point, transform } from '../modular/assembly';
import type { Part, Vec3 } from '../modular/assembly';
import { box, tube } from '../platform-primitives';
import { stretcherModel } from './stretcher-model';
import type { StretcherSide } from './stretcher-model';
import { turnoutEquipmentAnchors } from './turnout-anchors';
import { tongueBranchTravel } from './tongue-motion';
import { driveHousing, driveFoundation } from './mechanical-drive-parts';

export function mechanicalDriveModel(
  n: Network,
  sw: Switch,
  side: StretcherSide,
  elapsed: number | null,
  open = false,
) {
  const origin = turnoutEquipmentAnchors(n, sw, side).drive;
  const yaw =
    outward(n.edges[sw.branches[0]], sw.nodeId, 0).angle +
    (side === 'left' ? Math.PI : 0);
  const travel = [0, 1].map((i) => tongueBranchTravel(sw, elapsed, i));
  const end = stretcherModel(n, sw, [travel[0], travel[1]], side).driveAnchor;
  const connection = transform(
    point(end.x - origin.x, end.y - origin.y),
    point(),
    -yaw,
  );
  return {
    origin,
    yaw,
    connection,
    anchors: {
      rod: connection,
      wireIn: point(0.38, 0.3, 0.08),
      wireOut: point(0.38, 0.4, 0.14),
    },
    parts: driveParts(connection, open),
  };
}

function driveMechanism(connection: Vec3): Part[] {
  const turn = -connection.y / 0.07;
  return [
    { id: 'drive-rack', origin: connection, shapes: rackShapes() },
    {
      id: 'drive-drum',
      origin: point(0.13, 0.32, 0.06),
      yaw: turn,
      shapes: drumShapes(),
    },
    {
      id: 'drive-wire-ports',
      origin: point(),
      shapes: [
        tube(point(0.38, 0.3, 0.08), point(0.12, 0.3, 0.08), 0.012, 0x77796c),
        tube(point(0.38, 0.4, 0.14), point(0.12, 0.4, 0.14), 0.012, 0x77796c),
      ],
    },
  ];
}

function rackShapes(): Part['shapes'] {
  return [
    box(-0.045, -0.035, -0.015, 0.09, 0.8, 0.035, 0x595c51),
    tube(point(0, -0.04), point(0, 0.14), 0.045, 0x77796c),
    ...Array.from({ length: 14 }, (_, i) =>
      box(0.04, 0.08 + i * 0.04, 0.003, 0.024, 0.018, 0.018, 0x86867a),
    ),
    box(-0.068, -0.035, -0.025, 0.136, 0.07, 0.06, 0x454b42),
    tube(point(0, 0, 0.02), point(0, 0, 0.055), 0.025, 0xa19c89),
  ];
}

function drumShapes(): Part['shapes'] {
  return [
    tube(point(0, 0, -0.025), point(0, 0, 0.015), 0.22, 0x333e35),
    tube(point(0, 0, 0.016), point(0, 0, 0.022), 0.19, 0x222c26),
    ...Array.from({ length: 6 }, (_, i) => {
      const a = (i * Math.PI) / 3;
      return tube(
        point(0, 0, 0.027),
        point(Math.cos(a) * 0.18, Math.sin(a) * 0.18, 0.027),
        0.016,
        0x667062,
      );
    }),
    tube(point(0, 0, 0.024), point(0, 0, 0.055), 0.045, 0x8c8d7c),
  ];
}

export function driveParts(connection: Vec3, open: boolean) {
  const [bedplate, ...hood] = driveHousing(open);
  return [
    ...driveFoundation(),
    bedplate,
    ...driveMechanism(connection),
    ...hood,
  ];
}

export function mechanicalDriveLanternAnchor(
  n: Network,
  sw: Switch,
  side: StretcherSide,
) {
  const origin = turnoutEquipmentAnchors(n, sw, side).drive;
  const yaw =
    outward(n.edges[sw.branches[0]], sw.nodeId, 0).angle +
    (side === 'left' ? Math.PI : 0);
  return transform(point(-0.64, 0.32, -origin.z), origin, yaw);
}
