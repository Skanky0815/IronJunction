import { point, placeAssembly } from './modular/assembly';
import type { Part, PlacedPart, Vec3 } from './modular/assembly';
import type { WireRun } from './wire-route-model';
import { wireCornerCover } from './tracks/wire-transmission-parts';
import { tensionerAssembly } from './tracks/wire-tensioner-kit';
import { wireTensionerSite } from './wire-route-strands';

export function wireTensionerParts(run: WireRun) {
  return run.bank
    ? [0, 1].flatMap((strand) =>
        component(
          tensionerAssembly(0, point(), strand),
          wireTensionerSite(run, strand),
          run.bankYaw,
          `${run.id}:tensioner:${strand}`,
        ),
      )
    : [];
}

export function wireCornerParts(runs: WireRun[]) {
  const corners = new Map<string, { point: Vec3; count: number }>();
  for (const run of runs)
    for (const p of run.points.slice(1, run.kind === 'signal' ? -2 : -1)) {
      const key = `${p.x.toFixed(3)}:${p.y.toFixed(3)}`;
      const previous = corners.get(key);
      corners.set(key, {
        point: point(p.x, p.y),
        count: (previous?.count ?? 0) + 1,
      });
    }
  return [...corners].flatMap(([key, c]) => {
    const cover = wireCornerCover();
    return component([cover], c.point, 0, `corner:${key}`);
  });
}

export function component(
  parts: Part[],
  origin: Vec3,
  yaw: number,
  id: string,
): PlacedPart[] {
  const root = `wire:${id}`;
  return placeAssembly(
    {
      id: root,
      parts: [
        { id: root, origin, yaw, shapes: [] },
        ...parts.map((p) => ({
          ...p,
          id: `${root}:${p.id}`,
          parent: p.parent ? `${root}:${p.parent}` : root,
        })),
      ],
    },
    {},
  );
}
