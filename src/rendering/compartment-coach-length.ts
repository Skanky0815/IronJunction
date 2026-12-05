import { COACH_TEMPLATES } from '../shared/coach-templates';
import type { CoachLivery } from './compartment-coach-spec';
import { point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';

export function coachAxleBase(variant: CoachLivery, length: number) {
  const spec = COACH_TEMPLATES[variant];
  return (spec.axleBase * length) / spec.length;
}
const runningPart = (p: Part) =>
  /^coach:(axle|wheel|wheel-spokes|suspension|brakes):/.test(p.id);
export function coachLengthLayout(
  parts: Part[],
  length: number,
  axleBase = (7 * length) / 12,
): Part[] {
  const ratio = length / 12;
  const local = (v: Vec3) => point(v.x * ratio, v.y, v.z);
  return parts.map((p) => ({
    ...p,
    origin: runningPart(p)
      ? point((p.origin.x * axleBase) / 7, p.origin.y, p.origin.z)
      : local(p.origin),
    anchors:
      p.anchors &&
      Object.fromEntries(
        Object.entries(p.anchors).map(([id, v]) => [id, local(v)]),
      ),
    shapes: runningPart(p)
      ? p.shapes
      : p.shapes.map((s) => {
          if (s.kind === 'surface')
            return { ...s, points: s.points.map(local) };
          if (s.kind === 'tube')
            return { ...s, from: local(s.from), to: local(s.to) };
          return { ...s, from: local(s.from), size: local(s.size) };
        }),
  }));
}
