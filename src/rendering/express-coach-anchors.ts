import { bayStep } from '../shared/bay-coach-step';
import {
  bavarianCoaches,
  isBayCoach,
  type BayVariant,
} from '../shared/bay-express';
import { expressModelX, expressPivot } from './express-coach-layout';
import { point } from './modular/assembly';
import { EXPRESS as E, expressWindows } from './express-coach-spec';
import type { ExpressModel } from './express-coach-spec';
export function expressAnchors(variant: ExpressModel) {
  return Object.fromEntries([
    ...[-1, 1].flatMap((end) =>
      endAnchors(end).map(([id, p]) => [
        id,
        isBayCoach(variant) && id.startsWith('shunter:')
          ? bayStep(bavarianCoaches[variant].length, end)
          : id.startsWith('bogie:')
            ? { ...p, x: end * expressPivot(variant) }
            : { ...p, x: expressModelX(variant, p.x) },
      ]),
    ),
    ...expressSeatSlots(variant).map((s) => [s.id, s.position]),
  ]);
}
export function endAnchors(end: number): [string, ReturnType<typeof point>][] {
  const stepY = E.entranceHalfWidth + E.bottomStep.offset + 0.09;
  const stepZ = E.bottomStep.z + E.bottomStep.thickness;
  return [
    [`coupling:${end}`, point((end * E.length) / 2, 0, 1.04)],
    [`couplingTrigger:${end}`, point((end * E.length) / 2, 0, 1.04)],
    [`gangway:${end}`, point(end * E.bodyEnd, 0, E.floor)],
    [`bogie:${end}`, point(end * E.bogieCenter, 0, 0.95)],
    [`shunter:${end}`, point(end * E.doorCenter, end * stepY, stepZ)],
    ...[-1, 1].flatMap((side): [string, ReturnType<typeof point>][] => [
      [
        `tail:${end}:${side}`,
        point(end * 9.25, side * (E.entranceHalfWidth - 0.06), 3.27),
      ],
      [
        `buffer:${end}:${side}`,
        point((end * E.length) / 2, side * 0.875, 1.04),
      ],
      [
        `boarding:${end}:${side}`,
        point(end * E.doorCenter, side * (E.entranceHalfWidth + 0.05), E.floor),
      ],
    ]),
    [`tailDisc:${end}`, point((end * E.length) / 2, end * 0.875, 1.04)],
  ];
}
export function expressSeatSlots(variant: ExpressModel) {
  if (isBayCoach(variant)) return baySeats(variant);
  return expressWindows(variant).flatMap(({ x }, compartment) =>
    [-1, 1].flatMap((bench) =>
      [-1, 1].map((row) => ({
        id: `seat:${compartment}:${bench}:${row}`,
        position: point(
          expressModelX(variant, x + bench * 0.36),
          row * 1.08,
          E.floor + 0.475,
        ),
        angle: bench > 0 ? Math.PI : 0,
      })),
    ),
  );
}

export function bayCompartments(variant: BayVariant) {
  const row = bavarianCoaches[variant].centers.slice(1, -1);
  const pitch = variant === 'bay11' ? 1.6 : 1.85;
  return row.map((x, i) => ({
    start: (x + (row[i - 1] ?? x - pitch)) / 2,
    end: (x + (row[i + 1] ?? x + pitch)) / 2,
  }));
}
function baySeats(variant: BayVariant) {
  const rows = variant === 'bay11' ? [-3, -1, 1, 3] : [-1, 1];
  return bayCompartments(variant).flatMap(({ start, end }, compartment) =>
    [-1, 1].flatMap((bench) =>
      rows.map((row) => ({
        id: 'seat:' + compartment + ':' + bench + ':' + row,
        position: point(
          bench < 0 ? start + 0.32 : end - 0.34,
          variant === 'bay11' ? 0.4 + row * 0.24 : 0.37 + row * 0.53,
          1.75,
        ),
        angle: bench > 0 ? Math.PI : 0,
      })),
    ),
  );
}
