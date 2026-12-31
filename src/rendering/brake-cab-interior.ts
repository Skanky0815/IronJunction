import { point, assemblyAnchor, transform } from './modular/assembly';
import type { Part, PlacedPart, Vec3 } from './modular/assembly';
import { box, surface } from './platform-primitives';

export const BRAKEMAN_STAND = 'brakeman:stand';
export const BRAKEMAN_CONTROL = 'brakeman:control';
export const BRAKEMAN_EYE = 'brakeman:eye';

export function brakeCabInterior(
  id: string,
  parent: string,
  origin: Vec3,
  yaw = 0,
  control = point(0.36, 0, 0.895),
): Part {
  return {
    id,
    parent,
    origin,
    yaw,
    anchors: {
      [BRAKEMAN_STAND]: point(),
      [BRAKEMAN_CONTROL]: control,
      [BRAKEMAN_EYE]: point(0.13, 0, 1.62),
    },
    shapes: [
      box(-0.2, -0.29, 0.75, 0.34, 0.58, 0.05, 0x746044, 'wagonInteriorWood'),
      box(-0.2, -0.28, 1.04, 0.035, 0.56, 0.26, 0x786447, 'wagonInteriorWood'),
      box(0.25, -0.24, 0.79, 0.18, 0.48, 0.04, 0x4a4b3b),
    ],
  };
}

export function brakeCabGlass(
  origin: Vec3,
  width: number,
  height: number,
  axis: 'x' | 'y',
): Part['shapes'] {
  const at = (u: number, z: number, offset = 0) =>
    axis === 'y'
      ? point(origin.x + u, origin.y + offset, origin.z + z)
      : point(origin.x + offset, origin.y + u, origin.z + z);
  return [
    {
      ...surface(
        [at(0, 0), at(width, 0), at(width, height), at(0, height)],
        0x78918f,
      ),
      alpha: 0.18,
    },
    glassReflection(at, width, height),
  ];
}

export function brakeCabMount(parts: PlacedPart[]) {
  const part = parts.find((p) => p.anchors?.[BRAKEMAN_STAND]);
  if (!part) return null;
  return {
    position: assemblyAnchor(parts, part.id, BRAKEMAN_STAND)!,
    control: assemblyAnchor(parts, part.id, BRAKEMAN_CONTROL)!,
    eye: assemblyAnchor(parts, part.id, BRAKEMAN_EYE)!,
    seatHeight: part.anchors?.['brakeman:seat']?.z,
    angle: part.angle,
  };
}

function glassReflection(
  at: (u: number, z: number, offset: number) => Vec3,
  width: number,
  height: number,
) {
  return {
    ...surface(
      [
        at(width * 0.13, height * 0.1, 0.002),
        at(width * 0.16, height * 0.1, 0.002),
        at(width * 0.16, height * 0.9, 0.002),
        at(width * 0.13, height * 0.9, 0.002),
      ],
      0xb4c4bf,
    ),
    alpha: 0.35,
  };
}

export function openBrakemanMount(parts: PlacedPart[]) {
  const root = parts.find((part) => part.anchors?.brakemanStand);
  const position = root && assemblyAnchor(parts, root.id, 'brakemanStand');
  if (!root || !position) return null;
  return {
    position,
    seatHeight: undefined,
    angle: root.angle,
    control: transform(point(0.36, 0, 0.895), position, root.angle),
    eye: transform(point(0.13, 0, 1.62), position, root.angle),
  };
}
