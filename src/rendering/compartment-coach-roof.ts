import { isElAb3 } from '../shared/coach-templates';
import { barrelRoofHeight, roofEndCap } from './compartment-coach-roof-profile';
import { box, surface, tube } from './platform-primitives';
import { point } from './modular/assembly';
import type { CoachLivery } from './compartment-coach-spec';
import { coachPart, coachColor, coachDoorX } from './compartment-coach-spec';

export function coachRoofs(variant: CoachLivery) {
  if (isElAb3(variant)) return gastellRoof();
  return [
    coachPart('roof', barrel(-5.38, 4.44, 1.52, 3.36, 0.28)),
    coachPart('clerestory', clerestory(variant)),
    coachPart('clerestory-roof', barrel(-5.38, 4.44, 0.57, 3.92, 0.06)),
    coachPart('brake-cab-roof', cabRoof()),
  ];
}
function gastellRoof() {
  return [
    coachPart(
      'roof',
      barrel(-5.38, 4.44, 1.52, 3.36, 0.28).map((s) => ({
        ...s,
        color: 0x99978c,
      })),
    ),
    coachPart(
      'vents',
      Array.from({ length: 5 }, (_, i) =>
        tube(
          point(coachDoorX(i), 0, 3.63),
          point(coachDoorX(i), 0, 3.74),
          0.065,
          0x303b32,
        ),
      ),
    ),
    coachPart(
      'brake-cab-roof',
      cabRoof().map((s) => ({ ...s, color: 0x99978c })),
    ),
  ];
}
function barrel(
  start: number,
  end: number,
  half: number,
  z: number,
  rise: number,
) {
  return Array.from({ length: 12 }, (_, i) => {
    const y = -half + (i * half) / 6,
      next = y + half / 6;
    const height = (v: number) => barrelRoofHeight(v, half, z, rise);
    return surface(
      [
        point(start, y, height(y)),
        point(end, y, height(y)),
        point(end, next, height(next)),
        point(start, next, height(next)),
      ],
      0xd9c7a2,
      'coachRoof',
    );
  });
}
function clerestory(variant: CoachLivery) {
  return [
    ...[-1, 1].flatMap((side) => [
      ...clerestoryPanels(side, variant),
      ...Array.from({ length: 14 }, (_, i) =>
        box(
          -5.13 + (i * 8.92) / 13,
          side * 0.54 - 0.014,
          3.65,
          0.51,
          0.028,
          0.19,
          0x78918f,
        ),
      ),
      ...Array.from({ length: 7 }, (_, i) =>
        tube(
          point(-4.75 + i * 1.34, side * 0.58, 3.68),
          point(-4.75 + i * 1.34, side * 0.66, 3.68),
          0.065,
          0x303b32,
        ),
      ),
    ]),
    ...roofVents(),
    ...clerestoryEnds(variant),
  ];
}

function roofVents() {
  return [
    ...Array.from({ length: 6 }, (_, i) =>
      tube(
        point(-4.4 + i * 1.58, 0, 3.96),
        point(-4.4 + i * 1.58, 0, 4.055),
        0.045,
        0xc8b994,
      ),
    ),
  ];
}

function cabRoof() {
  return [-1, 1].map((side) => {
    const corners = [
      point(4.36, side * 0.7, 3.97),
      point(5.39, side * 0.7, 3.97),
      point(5.39, 0, 4.19),
      point(4.36, 0, 4.19),
    ];
    return surface(
      side > 0 ? corners.reverse() : corners,
      0xd9c7a2,
      'coachRoof',
    );
  });
}

function clerestoryPanels(side: number, variant: CoachLivery) {
  return Array.from({ length: 5 }, (_, i) => {
    const start = i === 0 ? -5.25 : coachDoorX(i) - 0.41;
    const end = i === 4 ? 4.44 : coachDoorX(i + 1) - 0.41;
    return box(
      start,
      side * 0.51 - 0.025,
      3.59,
      end - start,
      0.05,
      0.32,
      coachColor(variant, i),
      'coachPaint',
    );
  });
}

function clerestoryEnds(variant: CoachLivery) {
  return [-5.25, 4.38].flatMap((x, i) => [
    ...roofEndCap(
      x,
      0.06,
      0.51,
      3.902,
      0.57,
      0.06,
      coachColor(variant, i === 0 ? 0 : 4),
    ),
    box(
      x,
      -0.51,
      3.59,
      0.06,
      1.02,
      0.33,
      coachColor(variant, i === 0 ? 0 : 4),
      'coachPaint',
    ),
  ]);
}
