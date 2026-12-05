import { point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';
import { surface } from './platform-primitives';
import { personnelBone, personnelOval } from './personnel-mesh';
import { STATION_PEOPLE } from './station-people-spec';
import type { StationPerson } from './station-people-spec';
import type { PersonnelPose } from './personnel-poses';
export function mapSeatedShape(
  shape: Part['shapes'][number],
  map: (v: Vec3) => Vec3,
): Part['shapes'][number] {
  if (shape.kind === 'surface')
    return { ...shape, points: shape.points.map(map) };
  if (shape.kind === 'tube')
    return { ...shape, from: map(shape.from), to: map(shape.to) };
  const a = map(shape.from),
    b = map(
      point(
        shape.from.x + shape.size.x,
        shape.from.y + shape.size.y,
        shape.from.z + shape.size.z,
      ),
    );
  return { ...shape, from: a, size: point(b.x - a.x, b.y - a.y, b.z - a.z) };
}
export function seatedLegs(kind: StationPerson, p: PersonnelPose) {
  const s = STATION_PEOPLE[kind];
  return [-1, 1].flatMap((side, i) => {
    const hip = point(p.hip.x, side * 0.105, p.hip.z),
      knee = p.knees[i];
    const ankle = point(p.feet[i].x, p.feet[i].y, p.feet[i].z + 0.115);
    if (kind === 'child') return childLeg(hip, knee, ankle);
    return [
      ...personnelBone(hip, knee, 0.095, 0.078, s.trousers),
      ...personnelOval(knee, point(0.078, 0.076, 0.08), s.trousers),
      ...personnelBone(knee, ankle, 0.076, 0.055, s.trousers),
    ];
  });
}
function childLeg(hip: Vec3, knee: Vec3, ankle: Vec3) {
  const mid = point(knee.x * 0.73, knee.y, (hip.z + knee.z) / 2),
    sock = point(ankle.x, ankle.y, ankle.z + 0.14);
  return [
    ...personnelBone(hip, mid, 0.095, 0.08, STATION_PEOPLE.child.trousers),
    ...personnelBone(mid, knee, 0.065, 0.06, STATION_PEOPLE.child.skin),
    ...personnelBone(knee, sock, 0.06, 0.055, STATION_PEOPLE.child.skin),
    ...personnelBone(sock, ankle, 0.06, 0.05, 0xb5b39f),
  ];
}
export function seatedSkirt(kind: StationPerson, drop: number) {
  const profile = skirtProfile(drop);
  const sides = [-1, 1].map((side) =>
    profile.map(([x, z]) => point(x, side * 0.245, z)),
  );
  const color = STATION_PEOPLE[kind].trousers;
  return [
    surface([...sides[0]].reverse(), color),
    surface(sides[1], color),
    ...profile.map((_, i) =>
      surface(
        [
          sides[0][i],
          sides[1][i],
          sides[1][(i + 1) % profile.length],
          sides[0][(i + 1) % profile.length],
        ],
        color,
      ),
    ),
    ...(kind === 'countrywoman' ? seatedApron(drop) : []),
  ];
}
function seatedApron(drop: number) {
  return [
    surface(
      [
        point(0.135, -0.17, 0.215),
        point(0.135, 0.17, 0.215),
        point(0.439, 0.19, 0.12),
        point(0.439, -0.19, 0.12),
      ],
      0xbcb7a1,
    ),
    surface(
      [
        point(0.439, -0.19, 0.12),
        point(0.439, 0.19, 0.12),
        point(0.516, 0.19, -drop + 0.18),
        point(0.516, -0.19, -drop + 0.18),
      ],
      0xbcb7a1,
    ),
  ];
}

function skirtProfile(drop: number) {
  const profile = [
    [-0.17, 0],
    [-0.14, 0.21],
    [0.12, 0.21],
    [0.22, 0.15],
    [0.43, 0.11],
    [0.51, -0.05],
    [0.51, -drop + 0.08],
    [0.34, -drop + 0.07],
    [0.3, -0.06],
    [0.19, -0.015],
  ];
  return profile;
}
