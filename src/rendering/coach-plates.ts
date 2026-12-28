import { saxonCc } from './cc-spec';
import { expressWindows, type ExpressVariant } from './express-coach-spec';
import { expressModelX } from './express-coach-layout';
import { ccCells, type CcVariant } from './cc-spec';
import type { GoodsPlate } from './goods-wagon-plates';

function coach(x: number, y: number, z: number, height = 0.48): GoodsPlate {
  return { x, y, z, height, mark: 'preussenCoach' };
}

function secondDoors(variant: CcVariant) {
  if (saxonCc(variant)) return [];
  const doors = ccCells(variant).filter((c) => !c.abort);
  return [doors[1], doors[doors.length - 2]].map((c) => ({
    ...coach(c.x, 1.52, 1.71, 0.33),
    index: c.index,
  }));
}

function secondWindows(variant: ExpressVariant) {
  if (variant === 'wl6u')
    return [-5.47, 5.29].map((x) =>
      coach(expressModelX(variant, x), 1.515, 1.74, 0.48),
    );
  const windows = expressWindows(variant);
  return [windows[1], windows[windows.length - 2]].map(({ x }) =>
    coach(expressModelX(variant, x), 1.515, 1.76, 0.5),
  );
}

export const coachPlates = {
  compartment: (length: number) =>
    coach((0.165 * length) / 12, 1.453, 1.705, 0.39),
  cc: secondDoors,
  express: secondWindows,
  pw: (mark: string): GoodsPlate =>
    mark === 'Pwg'
      ? {
          ...coach(0.075, 1.52, 2.11, 0.35),
          mark: 'preussen',
          caption: { district: '', lines: ['Halle 4095 Pwg'], size: 0.13 },
        }
      : coach(2.26, 1.4, 1.84),
  pw3: coach(0.75, 1.545, 2.64, 0.51),
  pw4: (x: number) => coach(x, 1.58, 1.78, 0.5),
  pwpost: { ...coach(0.15, 1.46, 2.45, 0.6), mark: 'reichspost' } as const,
};
