import { point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';
import { PERSONNEL_COLORS as C } from './personnel-clothing';
import { STATION_PEOPLE } from './station-people-spec';
import type { StationPerson } from './station-people-spec';
export function scaledStationPart(p: Part, factor: number): Part {
  const v = (p: Vec3) => point(p.x * factor, p.y * factor, p.z * factor);
  return {
    ...p,
    origin: v(p.origin),
    anchors:
      p.anchors &&
      Object.fromEntries(Object.entries(p.anchors).map(([k, p]) => [k, v(p)])),
    shapes: p.shapes.map((s) =>
      s.kind === 'box'
        ? { ...s, from: v(s.from), size: v(s.size) }
        : s.kind === 'tube'
          ? { ...s, from: v(s.from), to: v(s.to), radius: s.radius * factor }
          : { ...s, points: s.points.map(v) },
    ),
  };
}
export function clothingColor(kind: StationPerson, color: number) {
  const s = STATION_PEOPLE[kind];
  if (color === C.blue) return s.coat;
  if (color === 0x3f4a54) return s.trousers;
  return color === C.skin ? s.skin : color;
}
