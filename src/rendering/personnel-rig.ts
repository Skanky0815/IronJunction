import { point } from './modular/assembly';
import type { PlacedPart, Vec3 } from './modular/assembly';
import type { Shape } from './modular/shape-frames';
import { boxFaces } from './p8-hatches';
import { personnelBone, personnelOval } from './personnel-mesh';
import {
  personnelHead,
  personnelTorso,
  trouserColor,
  uniformColor,
  PERSONNEL_COLORS as C,
} from './personnel-clothing';
import { boot, foldedFlag } from './personnel-model';
import type { PersonnelPose } from './personnel-poses';

export const THIGH = 0.42,
  SHIN = 0.4,
  UPPER_ARM = 0.29,
  FOREARM = 0.27,
  TORSO = 0.49;
const ANKLE = 0.115;

type Limb = { swing: number; bend: number; wristTurn?: number };
export type RigAngles = {
  lean: number;
  look?: number;
  yaw?: number;
  stance?: number;
  legs: [Limb, Limb];
  arms: [Limb, Limb];
};

const rot = (a: number, x: number, z: number) => [
  x * Math.cos(a) - z * Math.sin(a),
  x * Math.sin(a) + z * Math.cos(a),
];

function restPose(): PersonnelPose {
  const hip = point(),
    shoulder = point(0, 0, TORSO);
  return {
    hip,
    shoulder,
    head: point(0.06, 0, TORSO + 0.25),
    feet: [point(0, -0.105), point(0, 0.105)],
    knees: [point(0, -0.105), point(0, 0.105)],
    elbows: [point(), point()],
    hands: [point(), point()],
  };
}

function torsoShapes(): Shape[] {
  const p = restPose();
  return [
    ...personnelTorso(p, 'shunter'),
    ...personnelBone(
      p.shoulder,
      point(0.06, 0, TORSO + 0.15),
      0.055,
      0.05,
      C.skin,
    ),
    ...foldedFlag(p),
  ];
}

const down = (length: number) => point(0, 0, -length);

function tiltable(shapes: Shape[]) {
  return shapes.flatMap<Shape>((shape) =>
    shape.kind === 'box' ? boxFaces(shape) : [shape],
  );
}

const segments = {
  torso: tiltable(torsoShapes()),
  head: tiltable(personnelHead(restPose(), 'shunter')),
  thigh: [
    ...personnelBone(
      point(),
      down(THIGH),
      0.095,
      0.078,
      trouserColor('shunter'),
    ),
    ...personnelOval(
      down(THIGH),
      point(0.078, 0.076, 0.085),
      trouserColor('shunter'),
    ),
  ],
  shin: personnelBone(
    point(),
    down(SHIN),
    0.076,
    0.055,
    trouserColor('shunter'),
  ),
  boot: boot(point(0, 0, -ANKLE)),
  upperArm: [
    ...personnelOval(
      point(),
      point(0.082, 0.09, 0.09),
      uniformColor('shunter'),
    ),
    ...personnelBone(
      point(),
      down(UPPER_ARM),
      0.08,
      0.063,
      uniformColor('shunter'),
    ),
    ...personnelOval(
      down(UPPER_ARM),
      point(0.063, 0.065, 0.065),
      uniformColor('shunter'),
    ),
  ],
  forearm: [
    ...personnelBone(
      point(),
      down(FOREARM),
      0.06,
      0.037,
      uniformColor('shunter'),
    ),
    ...personnelOval(down(FOREARM), point(0.06, 0.044, 0.065), C.skin),
  ],
};

type Joint = { at: Vec3; angle: number; turn: boolean };

function moved(p: Vec3, j: Joint): Vec3 {
  const [x, z] = j.turn ? rot(j.angle, p.x, p.z) : [p.x, p.z];
  return point(j.at.x + x, j.at.y + p.y, j.at.z + z);
}

function placeShape(shape: Shape, j: Joint): Shape {
  if (shape.kind === 'surface')
    return { ...shape, points: shape.points.map((p) => moved(p, j)) };
  if (shape.kind === 'tube')
    return { ...shape, from: moved(shape.from, j), to: moved(shape.to, j) };
  return { ...shape, from: moved(shape.from, { ...j, turn: false }) };
}

function part(id: string, shapes: Shape[], j: Joint): PlacedPart {
  return {
    id: `shunter-rig:${id}`,
    origin: point(),
    position: point(),
    angle: 0,
    shapes: shapes.map((s) => placeShape(s, j)),
  };
}

const tip = (at: Vec3, angle: number, length: number) => {
  const [x, z] = rot(angle, 0, -length);
  return point(at.x + x, at.y, at.z + z);
};

function hipHeight(a: RigAngles) {
  return (
    ANKLE +
    Math.max(
      ...a.legs.map(
        (l) => Math.cos(l.swing) * THIGH + Math.cos(l.swing - l.bend) * SHIN,
      ),
    )
  );
}

function legParts(hip: Vec3, a: RigAngles, i: number): PlacedPart[] {
  const side = i ? 1 : -1,
    l = a.legs[i],
    at = point(hip.x, side * (a.stance ?? 0.105), hip.z);
  const knee = tip(at, l.swing, THIGH),
    ankle = tip(knee, l.swing - l.bend, SHIN);
  return [
    part(`thigh:${side}`, segments.thigh, { at, angle: l.swing, turn: true }),
    part(`shin:${side}`, segments.shin, {
      at: knee,
      angle: l.swing - l.bend,
      turn: true,
    }),
    part(`boot:${side}`, segments.boot, { at: ankle, angle: 0, turn: false }),
  ];
}

function armParts(hip: Vec3, a: RigAngles, i: number): PlacedPart[] {
  const side = i ? 1 : -1,
    l = a.arms[i];
  const [sx, sz] = rot(-a.lean, 0, TORSO - 0.035);
  const at = point(hip.x + sx, side * 0.19, hip.z + sz),
    elbow = tip(at, l.swing, UPPER_ARM);
  const fore = part(`fore:${side}`, segments.forearm, {
    at: elbow,
    angle: l.swing + l.bend,
    turn: true,
  });
  if (l.wristTurn) {
    const c = Math.cos(l.wristTurn),
      s = Math.sin(l.wristTurn);
    fore.angle = l.wristTurn;
    fore.position = point(
      elbow.x * (1 - c) + elbow.y * s,
      elbow.y * (1 - c) - elbow.x * s,
    );
  }
  return [
    part(`upper:${side}`, segments.upperArm, {
      at,
      angle: l.swing,
      turn: true,
    }),
    fore,
  ];
}

function headPart(hip: Vec3, a: RigAngles) {
  const joint = { at: hip, angle: -a.lean, turn: true };
  const head = part('head', segments.head, joint);
  if (!a.look) return head;
  const center = moved(restPose().head, joint);
  head.angle = a.look;
  head.position = point(
    center.x * (1 - Math.cos(a.look)),
    -center.x * Math.sin(a.look),
  );
  return head;
}

export function rigParts(a: RigAngles, ground = 0): PlacedPart[] {
  const hip = point(0, 0, ground + hipHeight(a));
  return [
    headPart(hip, a),
    part('torso', segments.torso, { at: hip, angle: -a.lean, turn: true }),
    ...[0, 1].flatMap((i) => [...legParts(hip, a, i), ...armParts(hip, a, i)]),
  ];
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mixLimb = (a: Limb, b: Limb, t: number): Limb => ({
  swing: mix(a.swing, b.swing, t),
  bend: mix(a.bend, b.bend, t),
  wristTurn: mix(a.wristTurn ?? 0, b.wristTurn ?? 0, t),
});

export function blendRig(a: RigAngles, b: RigAngles, t: number): RigAngles {
  return {
    lean: mix(a.lean, b.lean, t),
    stance: mix(a.stance ?? 0.105, b.stance ?? 0.105, t),
    yaw: mix(a.yaw ?? 0, b.yaw ?? 0, t),
    look: mix(a.look ?? 0, b.look ?? 0, t),
    legs: [mixLimb(a.legs[0], b.legs[0], t), mixLimb(a.legs[1], b.legs[1], t)],
    arms: [mixLimb(a.arms[0], b.arms[0], t), mixLimb(a.arms[1], b.arms[1], t)],
  };
}
