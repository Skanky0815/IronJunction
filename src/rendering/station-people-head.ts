import { point } from './modular/assembly';
import type { Vec3 } from './modular/assembly';
import { box } from './platform-primitives';
import { personnelLoft, personnelOval } from './personnel-mesh';
import { STATION_PEOPLE, skirted } from './station-people-spec';
import type { StationPerson } from './station-people-spec';
export function stationPersonHead(kind: StationPerson, c: Vec3) {
  const skin = STATION_PEOPLE[kind].skin;
  return [
    ...personnelOval(c, point(0.1, 0.095, 0.135), skin),
    ...personnelOval(
      point(c.x + 0.103, c.y, c.z - 0.004),
      point(0.035, 0.025, 0.032),
      skin,
    ),
    ...[-1, 1].flatMap((side) =>
      personnelOval(
        point(c.x, c.y + side * 0.095, c.z - 0.01),
        point(0.023, 0.018, 0.034),
        skin,
      ),
    ),
    ...face(c, kind),
    ...headwear(kind, c),
  ];
}
function face(c: Vec3, kind: StationPerson) {
  return [
    ...[-1, 1].map((side) =>
      box(
        c.x + 0.089,
        c.y + side * 0.043 - 0.008,
        c.z + 0.019,
        0.006,
        0.016,
        0.011,
        0x43433b,
      ),
    ),
    box(c.x + 0.099, c.y - 0.025, c.z - 0.052, 0.008, 0.05, 0.008, 0x956a58),
    ...facialHair(c, kind),
  ];
}
function headwear(kind: StationPerson, c: Vec3) {
  if (kind === 'lady') return ladyHat(c);
  if (kind === 'countrywoman') return kerchief(c);
  if (kind === 'traveller') return bowler(c);
  const officer = kind === 'stationmaster',
    child = kind === 'child';
  const color = officer ? 0x343e45 : child ? 0xbab9a4 : 0x726f5e;
  return [
    ...ovalAt(c, 0, 0.115, 0.132, 0.122, 0.048, color),
    ...ovalAt(c, 0.099, 0.094, 0.104, 0.106, 0.012, 0x343b37),
    ...(officer
      ? [
          box(
            c.x + 0.106,
            c.y - 0.083,
            c.z + 0.091,
            0.021,
            0.166,
            0.027,
            0x78504a,
          ),
          ...ovalAt(c, 0.129, 0.124, 0.009, 0.021, 0.019, 0xb2a16b),
        ]
      : []),
    ...(child
      ? [box(c.x - 0.14, c.y - 0.04, c.z - 0.01, 0.022, 0.025, 0.12, 0x4c5864)]
      : []),
  ];
}
function ovalAt(
  c: Vec3,
  x: number,
  z: number,
  rx: number,
  ry: number,
  rz: number,
  color: number,
) {
  return personnelOval(point(c.x + x, c.y, c.z + z), point(rx, ry, rz), color);
}
function bowler(c: Vec3) {
  return [
    ...ovalAt(c, 0, 0.108, 0.173, 0.151, 0.017, 0x4d4840),
    ...ovalAt(c, -0.008, 0.175, 0.113, 0.104, 0.103, 0x4a4741),
    ...ovalAt(c, 0, 0.124, 0.118, 0.109, 0.014, 0x363a35),
  ];
}
function ladyHat(c: Vec3) {
  return [
    ...ovalAt(c, -0.014, 0.108, 0.235, 0.218, 0.022, 0xb5a281),
    ...ovalAt(c, -0.015, 0.161, 0.127, 0.12, 0.072, 0xbaaa8b),
    ...ovalAt(c, -0.015, 0.134, 0.133, 0.127, 0.018, 0x825568),
    ...personnelOval(
      point(c.x - 0.06, c.y - 0.11, c.z + 0.19),
      point(0.039, 0.045, 0.035),
      0x9a6d7e,
    ),
    ...personnelOval(
      point(c.x - 0.1, c.y - 0.1, c.z + 0.22),
      point(0.025, 0.045, 0.07),
      0x74806a,
    ),
  ];
}
function kerchief(c: Vec3) {
  return [
    ...personnelLoft(
      [
        { center: point(c.x - 0.032, c.y, c.z + 0.005), rx: 0.103, ry: 0.117 },
        { center: point(c.x - 0.022, c.y, c.z + 0.097), rx: 0.114, ry: 0.116 },
        { center: point(c.x - 0.022, c.y, c.z + 0.15), rx: 0.045, ry: 0.059 },
      ],
      0x818775,
    ),
    ...personnelOval(
      point(c.x - 0.118, c.y, c.z - 0.065),
      point(0.047, 0.083, 0.063),
      0x747c6a,
    ),
  ];
}

function facialHair(c: Vec3, kind: StationPerson) {
  return [
    ...(kind === 'traveller' || kind === 'stationmaster'
      ? [
          box(
            c.x + 0.103,
            c.y - 0.04,
            c.z - 0.039,
            0.015,
            0.08,
            0.018,
            0x574a3e,
          ),
        ]
      : []),
    ...(skirted(kind)
      ? personnelOval(
          point(c.x - 0.094, c.y, c.z + 0.01),
          point(0.052, 0.087, 0.08),
          0x665144,
        )
      : []),
  ];
}
