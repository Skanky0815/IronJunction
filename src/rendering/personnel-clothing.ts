import { point } from './modular/assembly';
import type { Vec3 } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { personnelOval, personnelLoft } from './personnel-mesh';
import type { PersonnelPose, PersonnelRole } from './personnel-poses';
export const PERSONNEL_COLORS = {
  skin: 0xb69072,
  hair: 0x484035,
  boots: 0x383630,
  blue: 0x455362,
  cap: 0x303d48,
  shirt: 0x7d8177,
  trousers: 0x4e4c44,
  fieldGrey: 0x6a6c5c,
  stoneGrey: 0x56584d,
  capBand: 0x7a2f2a,
};

export function uniformColor(role: PersonnelRole) {
  if (role === 'fireman') return PERSONNEL_COLORS.shirt;
  return role === 'soldier'
    ? PERSONNEL_COLORS.fieldGrey
    : PERSONNEL_COLORS.blue;
}

export const trouserColor = (role: PersonnelRole) =>
  role === 'fireman'
    ? PERSONNEL_COLORS.trousers
    : role === 'soldier'
      ? PERSONNEL_COLORS.stoneGrey
      : 0x3f4a54;
export function personnelTorso(p: PersonnelPose, role: PersonnelRole) {
  const fireman = role === 'fireman',
    h = p.hip,
    s = p.shoulder;
  const sections = [
    { center: point(h.x, h.y, h.z - 0.07), rx: 0.14, ry: 0.18 },
    { center: point(h.x + 0.025, h.y, h.z + 0.14), rx: 0.125, ry: 0.165 },
    { center: point(s.x, s.y, s.z - 0.13), rx: 0.145, ry: 0.22 },
    { center: s, rx: 0.12, ry: 0.19 },
    { center: point(s.x, s.y, s.z + 0.045), rx: 0.07, ry: 0.075 },
  ];
  return [
    ...personnelLoft(sections, uniformColor(role)),
    ...frontDetails(p, fireman, role === 'soldier'),
  ];
}
const DETAIL = {
  railway: { lapel: 0x67717a, button: 0x9b947e, pocket: 0x35434d },
  soldier: { lapel: 0x585b4b, button: 0x8f8c7a, pocket: 0x4d4f42 },
};

function frontDetails(p: PersonnelPose, fireman: boolean, soldier: boolean) {
  const h = p.hip,
    s = p.shoulder,
    c = soldier ? DETAIL.soldier : DETAIL.railway;
  if (fireman) return suspenders(h, s);
  return [
    ...(soldier ? belt(h) : []),
    ...[-1, 1].map((side) =>
      surface(
        [
          point(s.x + 0.105, s.y, s.z),
          point(s.x + 0.12, s.y + side * 0.135, s.z - 0.045),
          point(s.x + 0.15, s.y + side * 0.055, s.z - 0.23),
        ],
        c.lapel,
      ),
    ),
    ...[0.14, 0.25, 0.36].map((dz) =>
      tube(
        point(h.x + 0.155, h.y, h.z + dz),
        point(h.x + 0.17, h.y, h.z + dz),
        0.012,
        c.button,
      ),
    ),
    box(h.x + 0.14, h.y - 0.13, h.z + 0.015, 0.012, 0.1, 0.08, c.pocket),
  ];
}

function belt(h: Vec3) {
  return personnelOval(
    point(h.x + 0.012, h.y, h.z + 0.07),
    point(0.142, 0.178, 0.028),
    0x2a2722,
  );
}
export function personnelHead(p: PersonnelPose, role: PersonnelRole) {
  const c = p.head,
    fireman = role === 'fireman';
  return [
    ...personnelOval(c, point(0.1, 0.095, 0.135), PERSONNEL_COLORS.skin),
    ...personnelOval(
      point(c.x + 0.104, c.y, c.z - 0.005),
      point(0.045, 0.025, 0.033),
      PERSONNEL_COLORS.skin,
    ),
    ...ears(c),
    ...(role === 'soldier' ? fieldCap(c) : cap(c, fireman)),
    ...faceDetails(c),
  ];
}

function cap(c: Vec3, fireman: boolean) {
  const color = fireman ? 0x5d5a50 : PERSONNEL_COLORS.cap;
  return [
    ...personnelOval(
      point(c.x - 0.01, c.y, c.z + 0.105),
      point(0.13, 0.119, fireman ? 0.045 : 0.052),
      color,
    ),
    ...personnelOval(
      point(c.x + 0.105, c.y, c.z + 0.095),
      point(0.108, 0.105, 0.012),
      0x333a36,
    ),
    ...(!fireman
      ? [
          box(
            c.x + 0.104,
            c.y - 0.085,
            c.z + 0.105,
            0.018,
            0.17,
            0.024,
            0x505b5e,
          ),
        ]
      : []),
  ];
}

function fieldCap(c: Vec3) {
  return [
    ...personnelOval(
      point(c.x - 0.005, c.y, c.z + 0.11),
      point(0.122, 0.112, 0.05),
      PERSONNEL_COLORS.fieldGrey,
    ),
    ...personnelOval(
      point(c.x - 0.005, c.y, c.z + 0.075),
      point(0.116, 0.108, 0.022),
      PERSONNEL_COLORS.capBand,
    ),
  ];
}

function suspenders(h: Vec3, s: Vec3) {
  return [-1, 1].map((side) =>
    surface(
      [
        point(h.x + 0.14, h.y + side * 0.1 - 0.017, h.z),
        point(s.x + 0.12, s.y + side * 0.13 - 0.017, s.z),
        point(s.x + 0.12, s.y + side * 0.13 + 0.017, s.z),
        point(h.x + 0.14, h.y + side * 0.1 + 0.017, h.z),
      ],
      0x565044,
    ),
  );
}

function ears(c: Vec3) {
  return [-1, 1].flatMap((side) =>
    personnelOval(
      point(c.x - 0.005, c.y + side * 0.095, c.z - 0.01),
      point(0.025, 0.018, 0.04),
      PERSONNEL_COLORS.skin,
    ),
  );
}

function faceDetails(c: Vec3) {
  return [
    ...[-1, 1].map((side) =>
      box(
        c.x + 0.087,
        c.y + side * 0.044 - 0.009,
        c.z + 0.025,
        0.008,
        0.018,
        0.012,
        0x41433b,
      ),
    ),
    box(
      c.x + 0.104,
      c.y - 0.043,
      c.z - 0.045,
      0.02,
      0.086,
      0.018,
      PERSONNEL_COLORS.hair,
    ),
  ];
}
