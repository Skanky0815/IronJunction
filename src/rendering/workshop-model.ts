import {
  mountainCylinderX,
  mountainPlateZ,
  mountainPlateY,
} from '../shared/p10-geometry';
import { G43, G54 } from '../shared/s1-geometry';
import { DII } from '../shared/dii-geometry';
import { XVIIIH } from '../shared/xviiih-geometry';
import { BAY55 } from '../shared/bay55-geometry';
import { G34H } from '../shared/g34h-geometry';
import { P35N } from '../shared/p35n-geometry';
import { S6, S10, S101, S102 } from '../shared/s3-geometry';
import { GT44 } from '../shared/gt44-geometry';
import { ITV } from '../shared/itv-geometry';
import { hinge as r33Face } from './r33-points';
import { S36 } from '../shared/s36-geometry';
import { T161 } from '../shared/t161-geometry';
import { point, transform } from './modular/assembly';
import type { PlacedPart, Vec3 } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { placedPersonnel } from './personnel-model';
import { personnelPose } from './personnel-poses';
import { G3 } from './g3-spec';
import { S9 } from './s9-spec';
import { G81 } from './g81-spec';
import { T11 } from './t11-spec';
import { T3 } from './t3-spec';
import { P8 } from './p8-spec';

const ptlFace = point(1.87, 0.46, 2.065);
const faces: Record<string, Vec3> = {
  gt44: GT44.doorHinge,
  itv: ITV.doorHinge,
  dii: DII.hinge,
  r33: r33Face,
  dxi: point(3.86, 0.525, 2.09),
  ptl: ptlFace,
  t3: point(2.98, 0.58, T3.boilerZ),
  vib: point(5.196, Math.abs(T161.doorHinge.y), T161.boilerZ),
  wt5: point(5.196, Math.abs(T161.doorHinge.y), T161.boilerZ),
  vic: point(5.196, Math.abs(T161.doorHinge.y), T161.boilerZ),
  t18: point(5.196, Math.abs(T161.doorHinge.y), T161.boilerZ),
  t161: point(5.19, Math.abs(T161.doorHinge.y), T161.boilerZ),
  t11: point(4.5, 0.66, T11.boilerZ),
  g81: point(7.98, 0.74, G81.boilerZ),
  g3: point(G3.smokeboxFront + 0.02, 0.63, G3.boilerZ),
  p31: point(G3.smokeboxFront + 0.02, 0.63, G3.boilerZ),
  g1: point(G3.smokeboxFront - 0.83, 0.63, G3.boilerZ),
  g2: point(G3.smokeboxFront + 0.02, 0.63, G3.boilerZ),
  g41: point(G3.smokeboxFront + 0.166 + 0.02, 0.63, G3.boilerZ),
  g42: point(G3.smokeboxFront + 0.093 + 0.02, 0.63, G3.boilerZ),
  g43: point(G43.front - 0.418, 0.63, G43.boilerZ),
  g51: point(G3.smokeboxFront + 0.02, 0.63, G3.boilerZ),
  g54: point(6.81, 0.63, G54.boilerZ),
  p1: point(G3.smokeboxFront + 0.02, 0.63, G3.boilerZ),
  p2: point(G3.smokeboxFront + 0.02, 0.63, G3.boilerZ),
  p32: point(G3.smokeboxFront + 0.02, 0.63, G3.boilerZ),
  s1: point(G3.smokeboxFront + 0.02, 0.63, G3.boilerZ),
  s4: point(6.52, 0.63, 2.26),
  s6: point(7.72, 0.8, S6.boilerZ),
  s10: point(S10.doorX + 0.02, 0.8, S10.boilerZ),
  s101: point(S101.doorX + 0.02, 0.8, S101.boilerZ),
  s102: point(S102.doorX + 0.02, 0.8, S102.boilerZ),
  p42: point(6.52, 0.63, 2.26),
  viiiv1: point(6.52, 0.72, 2.26),
  s2: point(5.68, 0.685, 2.6),
  s7: point(5.96, 0.764, 2.93),
  p7: point(6.49, 0.706, 2.73),
  p10: point(mountainCylinderX, mountainPlateY, mountainPlateZ),
  p6: point(6.45, 0.835, 2.62),
  xiih2: point(7.52, 0.75, 2.67),
  p41: point(6.52, 0.63, 2.26),
  p41o: point(5.52, 0.63, 2.26),
  s52o: point(6.52, 0.63, 2.5),
  s3o: point(6.52, 0.63, 2.26),
  s52: point(6.52, 0.63, 2.26),
  s51: point(6.52, 0.63, 2.26),
  s3: point(6.52, 0.63, 2.26),
  xviiih: XVIIIH.doorHinge,
  bay55: BAY55.doorHinge,
  g34h: G34H.doorHinge,
  p35n: P35N.doorHinge,
  s36: S36.doorHinge,
  s9: point(S9.smokeboxFront, 0.77, S9.boilerZ),
  g10l: point(8.02, 0.73, P8.boilerZ),
  g12: point(7.58, -0.76, 3),
  p8: point(8.02, 0.73, P8.boilerZ),
};
const steel = 0x565652,
  ash = 0x827b71;
const ease = (v: number) =>
  (1 - Math.cos(Math.PI * Math.max(0, Math.min(1, v)))) / 2;
export function workshopMotion(elapsed: number, remaining: number) {
  const opening = ease(Math.min(elapsed, remaining) / 3);
  const phase = Math.max(0, elapsed - 3) % 5;
  const swing = ease((phase - 1.3) / 1.35) - ease((phase - 3.5) / 1.5);
  const drop = ease((phase - 2.85) / 0.55);
  return {
    opening,
    swing,
    drop,
    lift: ease(phase / 1.2) - ease((phase - 2.7) / 0.6),
    working: opening === 1,
  };
}
type Motion = ReturnType<typeof workshopMotion>;
export function swivelDoor(door: PlacedPart, opening: number) {
  const face = faces[door.id.split(':')[0]];
  const pivot = door.anchors?.hinge;
  const hinge = pivot ? point(pivot.x, pivot.y) : point(face.x + 0.12, face.y);
  const travel =
    face === XVIIIH.doorHinge ||
    face === BAY55.doorHinge ||
    face === G34H.doorHinge ||
    face === P35N.doorHinge ||
    face === GT44.doorHinge ||
    face === DII.hinge ||
    face === r33Face ||
    face === ITV.doorHinge
      ? 1.43
      : pivot
        ? 2.08
        : 1.72;
  const yaw = Math.sign(hinge.y) * opening * travel;
  const offset = transform(point(-hinge.x, -hinge.y), hinge, yaw);
  return {
    ...door,
    position: transform(offset, door.position, door.angle),
    angle: door.angle + yaw,
  };
}

export const stageAnchor = point(T3.center + faces.t3.x);

function stageHeight(face: Vec3, lift: number) {
  return Math.max(1.26, face.z - 0.88 + lift);
}

export function workshopStage(
  angle: number,
  height = stageHeight(faces.t3, 0),
  position = point(),
): PlacedPart {
  return {
    id: 'stage',
    position,
    origin: point(),
    angle,
    shapes: staging(height),
  };
}

function staging(z: number) {
  return [
    box(0.65, -0.83, z - 0.09, 0.96, 1.22, 0.09, 0x937557, 'timber'),
    ...[-0.78, 0.34].flatMap((y) => [
      box(0.68, y, -0.14, 0.85, 0.055, 0.065, steel, 'iron'),
      ...[0.71, 1.45].map((x) =>
        box(x, y, -0.1, 0.065, 0.055, z, steel, 'iron'),
      ),
      tube(point(0.73, y, 0), point(1.48, y, z - 0.1), 0.025, steel),
    ]),
    ...[0.25, 0.53, 0.81, 1.09]
      .filter((h) => h < z - 0.1)
      .map((h) => box(1.45, -0.78, h, 0.15, 1.15, 0.045, 0x766047, 'timber')),
    ...ashBin(),
  ];
}
function ashBin() {
  const x = 0.71,
    y = -1.32;
  return [
    box(x - 0.41, y - 0.33, 0, 0.82, 0.66, 0.46, 0x494941, 'iron'),
    box(x - 0.36, y - 0.28, 0.46, 0.72, 0.56, 0.02, ash, 'stone'),
    ...[-1, 1].flatMap((s) => [
      box(x - 0.41, y + s * 0.31 - 0.02, 0.46, 0.82, 0.04, 0.17, steel, 'iron'),
      box(x + s * 0.39 - 0.02, y - 0.29, 0.46, 0.04, 0.58, 0.17, steel, 'iron'),
      ...[-0.27, 0.27].map((dx) =>
        tube(
          point(x + dx, y + s * 0.26, -0.05),
          point(x + dx, y + s * 0.33, -0.05),
          0.11,
          0x373733,
        ),
      ),
    ]),
  ];
}
function fireman(m: Motion, floor: number, reach = 0) {
  const p = personnelPose('fireman');
  const lean = 0.15 * (1 - m.lift);
  p.shoulder = point(0.16 + lean, 0, 1.34 - lean * 0.6);
  p.head = point(0.28 + lean, 0, 1.56 - lean * 0.7);
  const at = (t: number) =>
    point(
      0.16 + lean + t * (0.81 + reach),
      -0.12 + t * 0.26,
      1.08 + 0.15 * m.lift - t * (0.62 - 0.28 * m.lift),
    );
  p.hands = [at(0.08), at(0.57)];
  p.elbows = [
    point(0.08 + lean, -0.29, 1.08),
    point(0.44 + lean, 0.26, 1.06 + 0.12 * m.lift),
  ];
  const base = point(1.18 + reach, -0.18, floor),
    yaw = Math.PI + 1.17 * m.swing;
  const parts = placedPersonnel('fireman', base, yaw, p);
  for (const part of parts) {
    if (/:(leg|boot):/.test(part.id)) part.angle = Math.PI;
    if (part.id.endsWith(':equipment')) part.shapes = shovel(at, m);
  }
  parts.push(ashPart(base, yaw, at(1), m, floor));
  return parts;
}
function shovel(at: (t: number) => Vec3, m: Motion) {
  const tip = at(1),
    blade = (x: number, y: number) =>
      point(tip.x + x, tip.y + y, tip.z - x * (0.2 + m.drop));
  return [
    tube(at(0), tip, 0.022, 0xb08a58, 'timber'),
    tube(at(0.88), tip, 0.033, steel),
    surface(
      [
        blade(-0.02, -0.11),
        blade(0.23, -0.09),
        blade(0.23, 0.15),
        blade(-0.02, 0.11),
      ],
      0x898981,
      'iron',
    ),
  ];
}
function ashPart(
  position: Vec3,
  yaw: number,
  tip: Vec3,
  m: Motion,
  floor: number,
): PlacedPart {
  return {
    id: 'ash',
    position,
    origin: point(),
    angle: m.drop === 1 ? Math.PI + 1.17 : yaw,
    shapes: fallingAsh(tip, m, floor),
  };
}

function fallingAsh(tip: Vec3, m: Motion, floor: number) {
  return Array.from({ length: 7 }, (_, i) => {
    const fall = Math.max(0, m.drop - i * 0.045) / 0.73;
    const z = Math.max(
      0.51 - floor,
      tip.z + 0.025 - fall * fall * (tip.z + floor - 0.49),
    );
    const x = tip.x + 0.03 + (i % 3) * 0.043 + m.drop * 0.05;
    const y = tip.y - 0.08 + i * 0.03;
    return tube(
      point(x, y, z),
      point(x + 0.052, y, z + 0.013),
      0.032,
      i % 2 ? ash : 0x534d46,
    );
  });
}
function flues() {
  return [-1, 0, 1].flatMap((row) =>
    [-1, 0, 1].flatMap((column) => {
      const at = (x: number) => point(x, column * 0.135, 0.08 + row * 0.12);
      return [
        tube(at(0.021), at(0.029), 0.05, steel),
        tube(at(0.029), at(0.032), 0.034, 0x101010),
      ];
    }),
  );
}
export function exposedChamber(door: PlacedPart): PlacedPart {
  const face = faces[door.id.split(':')[0]];
  return {
    id: 'chamber',
    position: transform(point(face.x, 0, face.z), door.position, door.angle),
    origin: point(),
    angle: door.angle,
    shapes: chamber(face),
  };
}
function chamber(face: Vec3) {
  const radius = face.y - 0.07;
  return [
    tube(point(), point(0.012), radius + 0.04, 0x70695e),
    tube(point(0.012), point(0.02), radius, 0x080808),
    ...(face === ptlFace ? flues() : []),
    tube(
      point(0.021, 0, -radius * 0.62),
      point(0.035, 0, -radius * 0.62),
      radius * 0.29,
      0x48433f,
    ),
  ];
}
export function workshopParts(
  door: PlacedPart,
  m: Motion,
  fixedChamber = false,
): PlacedPart[] {
  const face = faces[door.id.split(':')[0]];
  const floor = stageHeight(face, door.position.z) - door.position.z;
  const at = transform(point(face.x), door.position, door.angle);
  return [
    swivelDoor(door, m.opening),
    ...(fixedChamber ? [] : [exposedChamber(door)]),
    ...workplace(face, floor, door.position.z, m).map((p) => ({
      ...p,
      position: transform(p.position, at, door.angle),
      angle: p.angle + door.angle,
    })),
  ];
}
function workplace(
  face: Vec3,
  floor: number,
  lift: number,
  m: Motion,
): PlacedPart[] {
  const reach = face === ptlFace ? 0.21 : 0;
  return [
    workshopStage(0, floor + lift, point(reach, 0, -lift)),
    ...(m.working ? fireman(m, floor, reach) : []),
  ];
}
