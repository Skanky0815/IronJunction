import { SLEEPER } from '../sleeper-model';
import type { JunctionModel } from './slip-profiles';
import { timber } from './slip-sleepers';
import type { SlipTimber } from './slip-sleepers';
import { tongueZone } from './slip-tongues';
import { dwwFrogs } from './dww-model';

function slideRange(model: JunctionModel) {
  const zones = model.tongues.map(tongueZone);
  return [
    Math.min(...zones.map((z) => z.from)),
    model.switches[1].stock.at + 3,
  ];
}

export function dwwGrid(model: JunctionModel) {
  const { grid, routes } = model,
    main = routes[0],
    count = Math.floor((main.start + main.length - grid.start) / grid.spacing),
    index = (t: number) => Math.round((t - grid.start) / grid.spacing),
    pairs = [
      0,
      count,
      ...dwwFrogs(routes).map((f) => index(f.a.route.point(f.sa).x)),
    ];
  return { pairs, count, grid };
}

export function dwwTimbers(model: JunctionModel): SlipTimber[] {
  const { pairs, count, grid } = dwwGrid(model);
  const { routes } = model;
  const slide = slideRange(model);
  const delta = (SLEEPER.width + SLEEPER.pairGap) / 2;
  return Array.from(
    { length: count + 1 },
    (_, i) => grid.start + i * grid.spacing,
  ).flatMap((t, i) =>
    (pairs.includes(i) ? [-delta, delta] : [0]).map((shift, k) =>
      timber(
        routes,
        t + shift,
        `${i}-${k}`,
        0,
        (x) => x >= slide[0] && x <= slide[1],
      ),
    ),
  );
}
