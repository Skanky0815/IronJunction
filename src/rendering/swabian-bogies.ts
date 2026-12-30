import { truckBrakes } from './local-brake-gear';
import { coachBogies } from './express-coach-bogies';
import { bayBogieFrame } from './bay-express-bogie';
import { point, type Part, type Vec3 } from './modular/assembly';
import { box, tube } from './platform-primitives';
import {
  localTruck,
  american,
  localBase,
  type LocalKey,
} from '../shared/bay-local-spec';

function truckDimensions(v: LocalKey) {
  const { bogieBase, axleBase } = localTruck(v);
  return { pivot: bogieBase / 2, wheelbase: axleBase };
}
export function localAxles(v: LocalKey, a: Record<string, Vec3>) {
  const { pivot, wheelbase } = truckDimensions(v);
  for (const e of [-1, 1]) {
    if (!american(v)) {
      a['axle:' + e] = point((e * localBase(v)) / 2, 0, 0.5);
      continue;
    }
    a['bogie:' + e] = point(e * pivot, 0, 1.08);
    for (const d of [-1, 1])
      a['axle:' + e + ':' + d] = point(e * pivot + (d * wheelbase) / 2, 0, 0.5);
  }
}
export function americanGear(v: LocalKey): Part[] {
  const { pivot, wheelbase } = truckDimensions(v);
  return coachBogies(pivot, wheelbase, true, bayBogieFrame).map((part) => {
    const axle = part.id.includes(':axle:');
    const id = part.id.replace(
      'express:',
      axle ? 'local:wheel-spokes:' : 'local:',
    );
    return {
      ...part,
      shapes:
        part.parent === 'express'
          ? [...part.shapes, ...truckBrakes(wheelbase)]
          : part.shapes,
      id,
      base: part.id,
      parent: part.parent?.replace('express', 'local'),
      ...(part.anchors
        ? {
            anchors: Object.fromEntries(
              Object.entries(part.anchors).map(([k, p]) => [id + ':' + k, p]),
            ),
          }
        : {}),
    };
  });
}
export function americanBraces(half: number) {
  const iron = 0x32322e;
  return [-1, 1].flatMap((e) =>
    [-1, 1].flatMap((s) => {
      const y = s * 1.28;
      return [
        tube(
          point(e * half, y, 3.06),
          point(e * (half + 0.74), y, 3.08),
          0.025,
          iron,
        ),
        tube(
          point(e * half, y, 2.77),
          point(e * (half + 0.49), y, 3.07),
          0.022,
          iron,
        ),
        box(e * half - 0.032, y - 0.026, 2.72, 0.064, 0.052, 0.39, iron),
      ];
    }),
  );
}

export function dark(shapes: Part['shapes']) {
  return shapes.map((q) => ({
    ...q,
    color:
      q.color === 0x62655d
        ? 0x777975
        : q.color === 0x525647
          ? 0x393e3b
          : 0x202322,
  }));
}
