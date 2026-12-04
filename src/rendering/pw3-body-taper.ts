import { point } from './modular/assembly';
import type { Box, Part, Surface, Vec3 } from './modular/assembly';
import { assemblyFaces } from './modular/mesh';
import { PW3 } from './pw3-spec';

export function pw3BodyPoint(p: Vec3): Vec3 {
  const t = Math.max(
    0,
    Math.min(1, (Math.abs(p.x) - PW3.taperStart) / (PW3.end - PW3.taperStart)),
  );
  return point(p.x, p.y * (1 - (t * PW3.endInset) / PW3.halfWidth), p.z);
}
export function pw3TaperBody(parts: Part[]): Part[] {
  return parts.map((p) =>
    ['pw3:rear-access', 'pw3:front-access'].includes(p.id) ? p : taperPart(p),
  );
}
function taperPart(p: Part): Part {
  if (p.id === 'pw3:end-porthole')
    return { ...p, origin: pw3BodyPoint(p.origin) };
  const origin = pw3BodyPoint(p.origin);
  const local = (v: Vec3) => {
    const q = pw3BodyPoint(
      point(v.x + p.origin.x, v.y + p.origin.y, v.z + p.origin.z),
    );
    return point(q.x - origin.x, q.y - origin.y, q.z - origin.z);
  };
  return {
    ...p,
    origin,
    anchors:
      p.anchors &&
      Object.fromEntries(
        Object.entries(p.anchors).map(([id, v]) => [id, local(v)]),
      ),
    shapes: p.shapes.flatMap<Part['shapes'][number]>((s) => {
      if (s.kind === 'surface') return [{ ...s, points: s.points.map(local) }];
      if (s.kind === 'tube')
        return [{ ...s, from: local(s.from), to: local(s.to) }];
      return boxSlices(s, p.origin.x).flatMap((b) => taperBox(b, local));
    }),
  };
}
function boxSlices(s: Box, originX: number): Box[] {
  const end = s.from.x + s.size.x;
  const cuts = [
    s.from.x,
    ...[-PW3.taperStart, PW3.taperStart]
      .map((x) => x - originX)
      .filter((x) => x > s.from.x && x < end),
    end,
  ];
  return cuts.slice(0, -1).map((x, i) => ({
    ...s,
    from: point(x, s.from.y, s.from.z),
    size: point(cuts[i + 1] - x, s.size.y, s.size.z),
  }));
}
function taperBox(s: Box, local: (p: Vec3) => Vec3): Surface[] {
  const part = {
    id: 'box',
    origin: point(),
    position: point(),
    angle: 0,
    shapes: [s],
  };
  return assemblyFaces([part]).map((f) => ({
    kind: 'surface',
    points: f.points.map(local),
    color: f.color,
    material: f.material,
    alpha: f.alpha,
    underlay: f.underlay,
  }));
}
