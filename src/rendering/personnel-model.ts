import { point, placeAssembly, transform } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { personnelBone, personnelOval } from './personnel-mesh';
import {
  personnelTorso,
  personnelHead,
  trouserColor,
  uniformColor,
  PERSONNEL_COLORS as C,
} from './personnel-clothing';
import { personnelPose } from './personnel-poses';
import type { PersonnelRole, PersonnelPose } from './personnel-poses';
export function personnelParts(
  role: PersonnelRole,
  p = personnelPose(role),
): Part[] {
  const root = `personnel:${role}`;
  const part = personnelPart(root);
  return [
    personnelRoot(root, p),
    part('torso', personnelTorso(p, role)),
    part('head', personnelHead(p, role)),
    part('neck', neck(p)),
    ...[-1, 1].flatMap((side, i) => [
      part(`leg:${side}`, leg(p, role, i, side)),
      part(`boot:${side}`, boot(p.feet[i], role === 'soldier')),
      part(`arm:${side}`, arm(p, role, i, side)),
      part(
        `hand:${side}`,
        personnelOval(p.hands[i], point(0.06, 0.044, 0.065), C.skin),
      ),
    ]),
    part(
      'equipment',
      role === 'fireman' ? shovel() : role === 'shunter' ? foldedFlag(p) : [],
    ),
  ];
}
export function placedPersonnel(
  role: PersonnelRole,
  origin = point(),
  angle = 0,
  pose = personnelPose(role),
  lookBack = false,
) {
  return placeAssembly(
    {
      id: `personnel:${role}`,
      parts: personnelParts(role, pose).map((p) =>
        p.id.endsWith(':head') && lookBack
          ? {
              ...p,
              origin: point(2 * pose.head.x, 2 * pose.head.y),
              yaw: Math.PI,
            }
          : p,
      ),
    },
    {},
  ).map((p) => ({
    ...p,
    position: transform(p.position, origin, angle),
    angle: p.angle + angle,
  }));
}
function leg(p: PersonnelPose, role: PersonnelRole, i: number, side: number) {
  const hip = point(p.hip.x, p.hip.y + side * 0.105, p.hip.z),
    knee = p.knees[i];
  const ankle = point(p.feet[i].x, p.feet[i].y, p.feet[i].z + 0.115),
    color = trouserColor(role);
  return [
    ...personnelBone(hip, knee, 0.095, 0.078, color),
    ...personnelOval(knee, point(0.078, 0.076, 0.085), color),
    ...personnelBone(knee, ankle, 0.076, 0.055, color),
  ];
}
function arm(p: PersonnelPose, role: PersonnelRole, i: number, side: number) {
  const shoulder = point(
      p.shoulder.x,
      p.shoulder.y + side * 0.19,
      p.shoulder.z - 0.035,
    ),
    elbow = p.elbows[i];
  const fireman = role === 'fireman',
    color = uniformColor(role);
  return [
    ...personnelOval(shoulder, point(0.082, 0.09, 0.09), color),
    ...personnelBone(shoulder, elbow, 0.08, 0.063, color),
    ...personnelOval(elbow, point(0.063, 0.065, 0.065), color),
    ...personnelBone(
      elbow,
      p.hands[i],
      fireman ? 0.055 : 0.06,
      0.037,
      fireman ? C.skin : color,
    ),
    ...(fireman
      ? personnelOval(elbow, point(0.075, 0.075, 0.045), 0x9a9c8c)
      : []),
  ];
}
export function boot(p: Vec3, tall = false) {
  return [
    box(p.x - 0.085, p.y - 0.052, p.z, 0.22, 0.104, 0.023, 0x282b27),
    ...personnelOval(
      point(p.x + 0.025, p.y, p.z + 0.06),
      point(0.11, 0.052, 0.046),
      C.boots,
    ),
    ...personnelBone(
      point(p.x, p.y, p.z + 0.07),
      point(p.x, p.y, p.z + (tall ? 0.36 : 0.16)),
      tall ? 0.058 : 0.05,
      tall ? 0.06 : 0.05,
      C.boots,
    ),
  ];
}
function shovel() {
  const tip = point(1.33, 0.75, 0.45);
  return [
    tube(point(-0.15, 0, 1.3), tip, 0.018, 0x786447),
    surface(
      [
        point(1.26, 0.66, 0.44),
        point(1.4, 0.97, 0.4),
        point(1.46, 0.86, 0.37),
        point(1.43, 0.59, 0.4),
      ],
      0x444b46,
    ),
    ...personnelOval(point(1.37, 0.78, 0.43), point(0.06, 0.1, 0.05), 0x303730),
    tube(point(-0.15, -0.07, 1.3), point(-0.15, 0.07, 1.3), 0.018, 0x71624e),
  ];
}
export function foldedFlag(p: PersonnelPose) {
  const h = p.hip;
  return [
    surface(
      [
        point(h.x + 0.14, h.y - 0.12, h.z + 0.03),
        point(h.x + 0.18, h.y - 0.14, h.z - 0.32),
        point(h.x + 0.2, h.y - 0.015, h.z - 0.27),
      ],
      0x9a5c4d,
    ),
    tube(
      point(h.x + 0.14, h.y - 0.12, h.z + 0.1),
      point(h.x + 0.18, h.y - 0.12, h.z - 0.27),
      0.012,
      0x847354,
    ),
  ];
}

function personnelRoot(root: string, p: PersonnelPose): Part {
  return {
    id: root,
    origin: point(),
    shapes: [],
    anchors: {
      stand: point(),
      leftFoot: p.feet[0],
      rightFoot: p.feet[1],
      leftHand: p.hands[0],
      rightHand: p.hands[1],
      head: p.head,
    },
  };
}

function neck(p: PersonnelPose) {
  return personnelBone(
    p.shoulder,
    point(p.head.x, p.head.y, p.head.z - 0.1),
    0.055,
    0.05,
    C.skin,
  );
}

function personnelPart(root: string) {
  return (id: string, shapes: Part['shapes']): Part => ({
    id: `${root}:${id}`,
    parent: root,
    origin: point(),
    shapes,
  });
}
