import { point } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { personnelLoft, personnelOval } from './personnel-mesh';
import { STATION_PEOPLE, skirted } from './station-people-spec';
import type { StationPerson } from './station-people-spec';
import type { PersonnelPose } from './personnel-poses';
export function stationPersonUpperBody(kind: StationPerson) {
  const s = STATION_PEOPLE[kind];
  return [
    ...personnelLoft(
      [
        {
          center: point(0, 0, skirted(kind) ? 0.89 : 0.67),
          rx: 0.154,
          ry: 0.19,
        },
        { center: point(0, 0, 1.04), rx: 0.125, ry: 0.163 },
        { center: point(0.01, 0, 1.28), rx: 0.145, ry: 0.22 },
        { center: point(0.01, 0, 1.38), rx: 0.1, ry: 0.15 },
        { center: point(0.01, 0, 1.415), rx: 0.057, ry: 0.069 },
      ],
      s.coat,
    ),
    ...collar(kind),
    ...buttons(kind),
  ];
}
function collar(kind: StationPerson) {
  if (kind === 'stationmaster')
    return [box(0.084, -0.086, 1.355, 0.03, 0.172, 0.047, 0x59645f)];
  const color = kind === 'child' ? 0xc6c7b5 : 0xc8bfaa;
  return [
    surface(
      [
        point(0.118, -0.07, 1.375),
        point(0.17, 0, 1.14),
        point(0.118, 0.07, 1.375),
      ],
      color,
    ),
    ...lapels(kind),
    ...(!skirted(kind)
      ? [
          box(
            0.156,
            -0.019,
            1.19,
            0.012,
            0.038,
            0.15,
            kind === 'child' ? 0xb4b9aa : 0x5c4b43,
          ),
        ]
      : []),
    ...(kind === 'child' ? sailorTrim() : []),
  ];
}
function buttons(kind: StationPerson) {
  const officer = kind === 'stationmaster';
  return Array.from({ length: officer ? 5 : 3 }, (_, i) =>
    personnelOval(
      point(0.154, 0, 0.83 + i * (officer ? 0.105 : 0.09)),
      point(0.012, 0.012, 0.012),
      officer ? 0xb4a16e : 0x9b947f,
    ),
  ).flat();
}
function skirt(kind: StationPerson) {
  return personnelLoft(
    [
      { center: point(-0.02, 0, 0.13), rx: 0.24, ry: 0.305 },
      { center: point(-0.01, 0, 0.4), rx: 0.205, ry: 0.26 },
      { center: point(0, 0, 0.75), rx: 0.16, ry: 0.205 },
      { center: point(0, 0, 1.0), rx: 0.133, ry: 0.17 },
    ],
    STATION_PEOPLE[kind].trousers,
  );
}
function apron() {
  return [
    surface(
      [
        point(0.139, -0.11, 0.99),
        point(0.139, 0.11, 0.99),
        point(0.235, 0.22, 0.28),
        point(0.235, -0.22, 0.28),
      ],
      0xbcb7a1,
    ),
    box(0.139, -0.14, 0.975, 0.016, 0.28, 0.034, 0xc5bca3),
  ];
}
export function stationPersonLuggage(kind: StationPerson, p: PersonnelPose) {
  const h = p.hands[1];
  if (kind === 'stationmaster') return watch(h);
  if (kind === 'lady') return bag(h, 0x70575a, 0.28, 0.22);
  if (kind === 'countrywoman') return bag(h, 0x9b8866, 0.4, 0.27);
  if (kind === 'child') return bag(h, 0x877254, 0.3, 0.25);
  return bag(h, kind === 'worker' ? 0x806c51 : 0x8d6747, 0.5, 0.31);
}
function bag(
  h: { x: number; y: number; z: number },
  color: number,
  width: number,
  height: number,
) {
  const z = h.z - height - 0.1;
  return [
    box(h.x - width / 2, h.y - 0.08, z, width, 0.16, height, color),
    ...bagBands(h, width, height, z),
    tube(
      point(h.x - 0.06, h.y, h.z - 0.1),
      point(h.x - 0.04, h.y, h.z),
      0.012,
      0x554b3c,
    ),
    tube(
      point(h.x + 0.04, h.y, h.z),
      point(h.x + 0.06, h.y, h.z - 0.1),
      0.012,
      0x554b3c,
    ),
    tube(
      point(h.x - 0.04, h.y, h.z),
      point(h.x + 0.04, h.y, h.z),
      0.012,
      0x554b3c,
    ),
  ];
}
function watch(h: { x: number; y: number; z: number }) {
  return [
    ...personnelOval(
      point(h.x + 0.018, h.y, h.z + 0.036),
      point(0.038, 0.031, 0.013),
      0xb2a06e,
    ),
    ...personnelOval(
      point(h.x + 0.018, h.y, h.z + 0.046),
      point(0.028, 0.023, 0.004),
      0xcac5ad,
    ),
    tube(point(0.153, 0.1, 0.94), point(0.18, 0.16, 0.88), 0.006, 0x9b906e),
    tube(point(0.18, 0.16, 0.88), point(0.16, 0.19, 1.05), 0.006, 0x9b906e),
  ];
}

function lapels(kind: StationPerson) {
  return [-1, 1].map((side) =>
    surface(
      [
        point(0.114, side * 0.06, 1.385),
        point(0.16, side * 0.16, 1.27),
        point(0.157, side * 0.052, 1.12),
      ],
      STATION_PEOPLE[kind].coat,
    ),
  );
}

function sailorTrim() {
  return [
    tube(point(0.165, -0.12, 1.28), point(0.18, 0, 1.18), 0.008, 0xc9c9b8),
    tube(point(0.18, 0, 1.18), point(0.165, 0.12, 1.28), 0.008, 0xc9c9b8),
  ];
}

function bagBands(
  h: { x: number; y: number; z: number },
  width: number,
  height: number,
  z: number,
) {
  return [-1, 1].map((side) =>
    box(
      h.x + side * width * 0.29 - 0.011,
      h.y - 0.085,
      z + 0.016,
      0.022,
      0.17,
      height - 0.023,
      0x594a3b,
    ),
  );
}

export function stationPersonTorso(kind: StationPerson) {
  return [
    ...stationPersonUpperBody(kind),
    ...(skirted(kind) ? skirt(kind) : []),
    ...(kind === 'countrywoman' ? apron() : []),
  ];
}
