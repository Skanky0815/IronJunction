import { G9, G71, G72, G73, G82, G83 } from '../../shared/g9-geometry';
import { G80 } from '../../shared/g80-geometry';
import { point as at } from '../modular/assembly';
import type { SteamPoints } from './steam-points';
export const shortGoodsSteam: Record<string, SteamPoints> = {
  [G82.model]: {
    part: 'engine',
    shift: -G82.endShift - G82.tenderLength / 2,
    chimney: at(7, 0, 4.435),
    cylinder: at(7.325 + G82.gearShift, 1.11, 0.76),
    valve: at(1.28, 0, 4.2),
    radius: G82.radius,
  },
  [G83.model]: {
    part: 'engine',
    shift: -G83.endShift - G83.tenderLength / 2,
    chimney: at(7, 0, 4.435),
    cylinder: at(7.325 + G83.gearShift, 1.11, 0.76),
    valve: at(1.28, 0, 4.2),
    radius: G83.radius,
  },
  [G72.model]: {
    part: 'engine',
    shift: G80.shift - G72.shift - G80.tenderLength / 2,
    chimney: at(7.41, 0, 4.2),
    cylinder: at(7.63, 1.15, 0.84),
    valve: at(0.8 + 2 * G72.shift, 0, 3.52),
    radius: G72.radius,
  },
  [G73.model]: {
    part: 'engine',
    shift: G80.shift - G73.shift - G80.tenderLength / 2,
    chimney: at(G73.stack, 0, G73.stackZ),
    cylinder: at(7.63 - G73.setback, 1.33, 0.84),
    valve: at(0.8 + 2 * G73.shift, 0, 3.81 - G73.bodyDrop),
    radius: G73.radius,
  },
  [G71.model]: {
    part: 'engine',
    shift: G80.shift - G71.shift - G80.tenderLength / 2,
    chimney: at(7.41, 0, 4.2),
    cylinder: at(7.63, 1.19, 0.665),
    valve: at(1.125, 0, 3.52),
    radius: G71.radius,
  },
  [G9.model]: {
    part: 'engine',
    shift: G80.shift - G9.shift - G80.tenderLength / 2,
    chimney: at(7.54, 0, 4.29),
    cylinder: at(7.25, 1.2, 0.75),
    valve: at(0.8, 0, 3.94),
    radius: G9.radius,
  },
  [G80.model]: {
    part: 'engine',
    shift: G80.shift - G80.tenderLength / 2,
    chimney: at(7.34, 0, 4.21),
    cylinder: at(7.25, 1.2, 0.75),
    valve: at(0.2 + G80.cabOffset, 0, 3.94),
    radius: 0.675,
  },
};
