import type { Point } from '../shared/types';
import { point, transform } from './modular/assembly';
import type { WireRun } from './wire-route-model';
import { tensionerRuns } from './tracks/wire-tensioner-kit';

export function wireTensionerSite(run: WireRun, strand: number) {
  return transform(
    point(strand ? -0.45 : 0.45, 0),
    point(run.bank!.x, run.bank!.y),
    run.bankYaw,
  );
}

export function wireStrands(run: WireRun) {
  if (run.display) return run.display;
  return [0, 1].map((strand) => {
    const height = 0.16 + strand * 0.06;
    const shifted = run.points.map((p, i) => {
      const offset = offsetAt(run.points, i, strand ? 0.05 : -0.05);
      return point(p.x + offset.x, p.y + offset.y, height);
    });
    if (!run.bank) return [...shifted.slice(0, -1), run.ports[strand]];
    const through = tensionerRuns(
      wireTensionerSite(run, strand),
      strand,
      run.bankYaw,
    )[0].points;
    return [
      ...shifted.slice(0, run.baySegment + 1),
      ...through,
      ...shifted.slice(run.baySegment + 1, -1),
      run.ports[strand],
    ];
  });
}

function offsetAt(points: Point[], i: number, offset: number): Point {
  const normal = (a: Point, b: Point) => {
    const length = Math.hypot(b.x - a.x, b.y - a.y);
    return length < 1e-8
      ? point()
      : point(-(b.y - a.y) / length, (b.x - a.x) / length);
  };
  const a = normal(points[Math.max(0, i - 1)], points[i]);
  const b = normal(points[i], points[Math.min(points.length - 1, i + 1)]);
  if (i === 0) return point(b.x * offset, b.y * offset);
  if (i === points.length - 1) return point(a.x * offset, a.y * offset);
  const scale = offset / Math.max(0.1, 1 + a.x * b.x + a.y * b.y);
  return point((a.x + b.x) * scale, (a.y + b.y) * scale);
}

export function wireBayStrands(run: WireRun) {
  if (!run.bank) return [];
  return [0, 1].map((strand) => [
    { ...run.points[run.baySegment], z: 0.16 + strand * 0.06 },
    ...tensionerRuns(wireTensionerSite(run, strand), strand, run.bankYaw)[0]
      .points,
    { ...run.points[run.baySegment + 1], z: 0.16 + strand * 0.06 },
  ]);
}
