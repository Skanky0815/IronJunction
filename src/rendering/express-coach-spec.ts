import { threeAxle, type ThreeAxle } from '../shared/three-axle-coaches';
import {
  sax122,
  sax959,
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
export type ExpressVariant = 'c4u' | 'bc4u' | 'ab4u' | 'b4u';
export type ExpressModel = ExpressVariant | BayVariant | SaxCoach | ThreeAxle;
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
  ['ab4u', 'b4u'].includes(variant) || (variant === 'bc4u' && x < -1.35)
    ? EXPRESS.green
    : EXPRESS.brown;
export const expressWindows = (variant: ExpressVariant) =>
  ['ab4u', 'b4u'].includes(variant)
    ? Array.from({ length: 7 }, (_, i) => ({
        x: -5.8 + i * 2.08,
        width: 1.04,
      }))
    : variant === 'c4u'
      ? Array.from({ length: 9 }, (_, i) => ({
          x: -6.72 + i * 1.68,
          width: 0.84,
        }))
      : [
          ...[-6.72, -4.57, -2.42].map((x) => ({ x, width: 1.04 })),
          ...[-0.4, 1.28, 2.96, 4.64, 6.32].map((x) => ({ x, width: 0.84 })),
        ];

export const expressVariantLabel = (variant: ExpressModel) =>
  ({
    sax122: sax122.model,
    sax959: sax959.model,
    sax24: sax24.model,
    sax1047: sax1047.model,
    sax64: sax64.model,
    sax1808: sax1808.model,
    pr1184: threeAxle.pr1184.model,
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
    ab4u: 'AB4ü · I./II. Klasse',
    b4u: 'B4ü · II. Klasse',
  })[variant];

export const expressSmallWindows = (variant: ExpressVariant) =>
  ['ab4u', 'b4u'].includes(variant)
    ? [
        { x: -7.85, width: 0.32, frosted: false },
        { x: -7.15, width: 0.52, frosted: true },
        { x: 7.8, width: 0.52, frosted: true },
      ]
    : [-7.8, 7.8].map((x) => ({ x, width: 0.52, frosted: true }));

export const EXPRESS_IDENTITIES = {
  c4u: { number: '02583', city: 'Halle', leftClass: '3', rightClass: '3' },
  bc4u: { number: '02857', city: 'Halle', leftClass: '2', rightClass: '3' },
  ab4u: { number: '04282', city: 'Stettin', leftClass: '1', rightClass: '2' },
  b4u: { number: '04056', city: 'Hannover', leftClass: '2', rightClass: '2' },
};
