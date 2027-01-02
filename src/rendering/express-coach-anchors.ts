import { isDining, diningCars } from '../shared/dining-coaches';
import {
  isPrussianPlatform,
  openPlatform,
  prussianStudies,
  studyFor,
  platformGrade,
  isAdditionalPrussian,
  type AdditionalPrussian,
} from '../shared/prussian-three-axle';
import {
  badCompartments,
  isBadExpress,
  type BadExpress,
} from '../shared/bad-express';
import {
  threeAxle,
  isThreeAxle,
  isSaloon,
  salonChairs,
  salonStep,
  type Saloon,
} from '../shared/three-axle-coaches';
import { isSaxCoach, saxCompartments } from '../shared/sax-express';
import { bayStep } from '../shared/bay-coach-step';
import {
  bavarianCoaches,
  isBayCoach,
  type BayVariant,
} from '../shared/bay-express';
import {
  expressLength,
  expressModelX,
  expressPivot,
} from './express-coach-layout';
import { point } from './modular/assembly';
import { EXPRESS as E, expressWindows } from './express-coach-spec';
import type { ExpressModel } from './express-coach-spec';
function salonAnchors(v: Saloon) {
  const a: Record<string, ReturnType<typeof point>> = {};
  for (const end of [-1, 1]) {
    const length = threeAxle[v].length;
    const { x } = salonStep(v, end);
    for (const [id, p] of endAnchors(end)) {
      if (id.startsWith('gangway:') || id.startsWith('bogie:')) continue;
      if (id.startsWith('boarding:') && v === 'old91' && (end > 0 || p.y < 0))
        continue;
      a[id] = id.startsWith('shunter:')
        ? point(x, end * 1.55, 0.605)
        : id.startsWith('boarding:')
          ? point(x, Math.sign(p.y) * 1.3, 1.3)
          : id.startsWith('tail:')
            ? point(end * (length / 2 - 0.63), Math.sign(p.y) * 1.18, 2.4)
            : point((end * length) / 2, p.y, p.z);
    }
  }
  for (const s of expressSeatSlots(v)) a[s.id] = s.position;
  return a;
}
export function expressAnchors(variant: ExpressModel) {
  if (variant === 'mffed3i') variant = 'pr2653';
  if (isSaloon(variant)) return salonAnchors(variant);
  return Object.fromEntries([
    ...[-1, 1].flatMap((end) =>
      coachEndAnchors(variant, end)
        .filter(
          ([id]) =>
            (!isThreeAxle(variant) &&
              variant !== 'sax503' &&
              variant !== 'sax122') ||
            !id.startsWith('bogie:'),
        )
        .map(([id, p]) => [
          id,
          (isThreeAxle(variant) ||
            isSaxCoach(variant) ||
            isBadExpress(variant) ||
            isBayCoach(variant)) &&
          id.startsWith('shunter:')
            ? bayStep(expressLength(variant), end)
            : id.startsWith('bogie:')
              ? { ...p, x: end * expressPivot(variant) }
              : { ...p, x: expressModelX(variant, p.x) },
        ]),
    ),
    ...middleAnchors(variant),
    ...expressSeatSlots(variant).map((s) => [s.id, s.position]),
  ]);
}
function coachEndAnchors(variant: ExpressModel, end: number) {
  const anchors = endAnchors(end);
  if (!isPrussianPlatform(variant)) return anchors;
  const open = openPlatform(prussianStudies[studyFor(variant)].ends, end);
  for (const [id, p] of anchors) {
    if (id.startsWith('boarding:')) {
      p.x = end * (E.doorBayStart + 0.5);
      p.y = Math.sign(p.y) * 1.36;
    }
    if (id.startsWith('gangway:')) {
      p.x = end * (E.doorBayStart + (open ? 1.02 : 1.17));
      p.z = 1.26;
    }
    if (open && id.startsWith('tail:')) {
      p.y = Math.sign(p.y) * 1.28;
      p.z = 2.32;
    }
  }
  return anchors;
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
  if (variant === 'ciwl1180') return [];
  if (variant === 'mffed3i') return platformSeats('pr2653');
  if (isDining(variant))
    return diningCars[variant].tables.flatMap((x, i) =>
      [-1, 1].flatMap((d) =>
        [-1.08, -0.6, 0.6, 1.08].map((y) => ({
          id: 'seat:' + i + ':' + d + ':' + y,
          position: point(expressModelX(variant, x + d * 0.59), y, 1.76),
          angle: d > 0 ? Math.PI : 0,
        })),
      ),
    );
  if (isAdditionalPrussian(variant)) return platformSeats(variant);
  if (isSaloon(variant))
    return salonChairs(variant === 'old91').map(([x, y, d], i) => ({
      id: 'seat:' + i,
      position: point(x, y, 1.77),
      angle: d > 0 ? Math.PI : 0,
    }));
  return standardSeats(variant);
}
function threeSeats(variant: keyof typeof threeAxle) {
  return threeAxle[variant].centers.flatMap((x, i) =>
    [-1, 1].map((s) => ({
      id: 'seat:' + i + ':' + s,
      position: point(
        x + s * 0.4,
        variant === 'pr1184' ? (i % 2 ? 0.82 : -0.82) : 0.32,
        1.76,
      ),
      angle: s > 0 ? Math.PI : 0,
    })),
  );
}
function standardSeats(variant: Exclude<ExpressModel, Saloon>) {
  if (isSaxCoach(variant)) return saxSeats(variant);
  if (isThreeAxle(variant)) return threeSeats(variant);
  if (isBadExpress(variant)) return badSeats(variant);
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

function saxSeats(variant: import('../shared/sax-express').SaxCoach) {
  return saxCompartments(variant)
    .filter((c) => variant !== 'sax1047' || !c.first)
    .flatMap(({ left, right }, i) =>
      [-1, 1].flatMap((b) =>
        [-1, 1].map((r) => ({
          id: 'seat:' + i + ':' + b + ':' + r,
          position: point(
            b < 0 ? left + 0.365 : right - 0.365,
            0.34 + r * 0.5,
            1.76,
          ),
          angle: b > 0 ? Math.PI : 0,
        })),
      ),
    );
}

function middleAnchors(variant: ExpressModel) {
  if (variant === 'badPw06' || variant === 'elPp04')
    return [-1, 1].flatMap((end) =>
      [-1, 1].map((side) => [
        'loading:' + end + ':' + side,
        point(end * 2.65, side * 1.45, E.floor),
      ]),
    );
  return variant === 'sax959' || variant === 'sax961'
    ? [-1, 1].map((side) => [
        'boarding:0:' + side,
        point(0, side * (E.entranceHalfWidth + 0.03), E.floor),
      ])
    : [];
}
function badSeats(v: BadExpress) {
  return badCompartments(v).flatMap(({ x, width, grade }, i) =>
    [-1, 1].flatMap((b) =>
      Array.from({ length: grade + 1 }, (_, r) => ({
        id: 'seat:' + i + ':' + b + ':' + r,
        position: point(
          x + b * (width / 2 - 0.34),
          0.36 + ((r - grade / 2) * 1.84) / (grade + 1),
          1.75,
        ),
        angle: b > 0 ? Math.PI : 0,
      })),
    ),
  );
}

function platformSeats(key: AdditionalPrussian) {
  return threeAxle[key].centers.flatMap((x, i) => {
    const along = platformGrade(studyFor(key), x) === '4';
    return [-1, 1].flatMap((side) =>
      [-1, 1].map((d) => ({
        id: `seat:${i}:${side}:${d}`,
        position: point(
          x + d * (along ? 0.31 : 0.44),
          side * (along ? 1.1 : 0.82),
          1.75,
        ),
        angle: along ? (-side * Math.PI) / 2 : d > 0 ? Math.PI : 0,
      })),
    );
  });
}
