import {
  isCiwlStudy,
  ciwlStudies,
  type CiwlStudy,
} from '../shared/ciwl-studies';
import { isDining, diningCars } from '../shared/dining-coaches';
import type { Dining } from '../shared/dining-coaches';
import {
  regionalExpress as badExpress,
  type BadExpress,
} from '../shared/bad-express';
import { threeAxle, type ThreeAxle } from '../shared/three-axle-coaches';
import {
  sax122,
  sax959,
  sax961,
  sax24,
  sax1047,
  sax64,
  sax1808,
  sax09,
  sax10,
  sax250,
  sax503,
  type SaxCoach,
} from '../shared/sax-express';
import { bavarianCoaches, type BayVariant } from '../shared/bay-express';
import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
export type ExpressVariant =
  CiwlStudy | Dining | 'c4u' | 'bc4u' | 'ab4u' | 'ab6u' | 'wl6u' | 'b4u';
export type ExpressModel =
  BadExpress | ExpressVariant | BayVariant | SaxCoach | ThreeAxle;
import { CORRIDOR_COACH_TEMPLATES as templates } from '../shared/corridor-coach-templates';
export const AB6 = {
  pivot: templates.ab6u.bogieBase / 2,
  base: templates.ab6u.axleBase,
};
export const WL6 = {
  pivot: templates.wl6u.bogieBase / 2,
  base: templates.wl6u.axleBase,
};
export const EXPRESS = {
  length: 19.775,
  bodyEnd: 9.18,
  frameEnd: 9.2375,
  bogieCenter: 6.5,
  floor: 1.3,
  halfWidth: 1.45,
  entranceHalfWidth: 0.94,
  doorCenter: 8.82,
  bottomStep: { offset: 0.42, z: 0.55, thickness: 0.055 },
  doorBayStart: 8.14,
  eaves: 3.43,
  brown: 0x9d694b,
  green: 0x63745b,
  black: 0x282e2a,
  roof: 0xd5ccae,
};
export const expressPart = (
  id: string,
  shapes: Part['shapes'],
  origin = point(),
  parent = 'express',
): Part => ({ id: 'express:' + id, parent, origin, shapes });
export const expressColor = (variant: ExpressVariant, x: number) =>
  isCiwlStudy(variant)
    ? diningCars.wr4u.color
    : isDining(variant)
      ? diningCars[variant].color
      : ['ab4u', 'ab6u', 'wl6u', 'b4u'].includes(variant) ||
          (variant === 'bc4u' && x < -1.35)
        ? EXPRESS.green
        : EXPRESS.brown;
export const expressWindows = (variant: ExpressVariant) =>
  variant === 'ciwl1180'
    ? [-7.42, -6.12, -1.53, 1.53, 6.12, 7.42].map((x) => ({ x, width: 0.66 }))
    : isDining(variant)
      ? diningCars[variant].windows.map((x) => ({
          x,
          width: variant === 'wr4u' ? 1.04 : 1.05,
        }))
      : variant === 'wl6u' || variant === 'ciwl1868'
        ? Array.from({ length: 10 }, (_, i) => ({
            x: -6.04 + Math.floor(i / 2) * 2.71 + (i % 2) * 0.82,
            width: 0.65,
          }))
        : ['ab4u', 'ab6u', 'b4u'].includes(variant)
          ? Array.from({ length: 7 }, (_, i) => ({
              x: variant === 'ab6u' ? (i - 3) * 1.99 : -5.8 + i * 2.08,
              width: 1.04,
            }))
          : variant === 'c4u'
            ? Array.from({ length: 9 }, (_, i) => ({
                x: -6.72 + i * 1.68,
                width: 0.84,
              }))
            : [
                ...[-6.72, -4.57, -2.42].map((x) => ({ x, width: 1.04 })),
                ...[-0.4, 1.28, 2.96, 4.64, 6.32].map((x) => ({
                  x,
                  width: 0.84,
                })),
              ];

const expressLabels = {
  mffed3i: threeAxle.mffed3i.model,
  ciwl1868: ciwlStudies.ciwl1868.model,
  ciwl1180: ciwlStudies.ciwl1180.model,
  wr4u: diningCars.wr4u.model,
  wr6u: diningCars.wr6u.model,
  oldABC: badExpress.oldABC.model,
  elPp04: badExpress.elPp04.model,
  elAbb97: badExpress.elAbb97.model,
  badPw06: badExpress.badPw06.model,
  badC07: badExpress.badC07.model,
  badAB07: badExpress.badAB07.model,
  sax122: sax122.model,
  sax959: sax959.model,
  sax961: sax961.model,
  sax24: sax24.model,
  sax1047: sax1047.model,
  sax64: sax64.model,
  sax1808: sax1808.model,
  old90: threeAxle.old90.model,
  old91: threeAxle.old91.model,
  pr1184: threeAxle.pr1184.model,
  pr214: threeAxle.pr214.model,
  pr1538: threeAxle.pr1538.model,
  pr2429: threeAxle.pr2429.model,
  pr2282: threeAxle.pr2282.model,
  pr2653: threeAxle.pr2653.model,
  pr2842: threeAxle.pr2842.model,

  bay1270: threeAxle.bay1270.model,
  sax09: sax09.model,
  sax10: sax10.model,
  sax503: sax503.model,
  sax250: sax250.model,
  bay01: bavarianCoaches.bay01.model,
  bay08: bavarianCoaches.bay08.model,
  bay11: bavarianCoaches.bay11.model,
  c4u: 'C4ü · III. Klasse',
  bc4u: 'BC4ü · II./III. Klasse',
  wl6u: 'WL6ü · Schlafwagen',
  ab6u: 'AB6ü · I./II. Klasse',
  ab4u: 'AB4ü · I./II. Klasse',
  b4u: 'B4ü · II. Klasse',
};
export const expressVariantLabel = (variant: ExpressModel) =>
  expressLabels[variant];

export const expressSmallWindows = (variant: ExpressVariant) =>
  variant === 'ciwl1180'
    ? []
    : isDining(variant)
      ? diningCars[variant].kitchen.map((x) => ({
          x,
          width: variant === 'wr4u' ? 0.55 : 0.51,
          frosted: true,
        }))
      : variant === 'wl6u' || variant === 'ciwl1868'
        ? [-7.46, 6.51, 7.56].map((x) => ({ x, width: 0.58, frosted: true }))
        : variant === 'ab6u'
          ? [-7.48, 7.48].map((x) => ({ x, width: 0.68, frosted: true }))
          : ['ab4u', 'b4u'].includes(variant)
            ? [
                { x: -7.85, width: 0.32, frosted: false },
                { x: -7.15, width: 0.52, frosted: true },
                { x: 7.8, width: 0.52, frosted: true },
              ]
            : [-7.8, 7.8].map((x) => ({ x, width: 0.52, frosted: true }));

export const EXPRESS_IDENTITIES = {
  ciwl1868: { number: '1868', city: '', leftClass: '', rightClass: '' },
  ciwl1180: { number: '1180', city: '', leftClass: '', rightClass: '' },
  wr4u: {
    number: diningCars.wr4u.number,
    city: '',
    leftClass: '',
    rightClass: '',
  },
  wr6u: {
    number: diningCars.wr6u.number,
    city: '',
    leftClass: '',
    rightClass: '',
  },
  c4u: { number: '02583', city: 'Halle', leftClass: '3', rightClass: '3' },
  bc4u: { number: '02857', city: 'Halle', leftClass: '2', rightClass: '3' },
  wl6u: {
    number: templates.wl6u.number,
    city: '',
    leftClass: '',
    rightClass: '',
  },
  ab6u: {
    number: templates.ab6u.number,
    city: '',
    leftClass: '1',
    rightClass: '2',
  },
  ab4u: { number: '04282', city: 'Stettin', leftClass: '1', rightClass: '2' },
  b4u: { number: '04056', city: 'Hannover', leftClass: '2', rightClass: '2' },
};
