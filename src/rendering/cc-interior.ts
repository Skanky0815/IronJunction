import { shortBogieCc, saxonCc, sax3322Green } from './cc-spec';
import { ccCells, ccPart } from './cc-spec';
import type { CcCell, CcVariant } from './cc-spec';
import { point } from './modular/assembly';
import { box } from './platform-primitives';
import { COACH_SEAT_HEIGHT } from './compartment-coach-seats';
export function ccSeatSlots(variant: CcVariant) {
  const rows =
    shortBogieCc(variant) ||
    variant === 'cc04' ||
    variant === 'cc06' ||
    variant === 'bcc05' ||
    variant === 'bcc07' ||
    (saxonCc(variant) && variant !== 'saxAB' && variant !== 'saxAB97')
      ? [-1.5, -0.5, 0.5, 1.5]
      : [-1, 0, 1];
  return ccCells(variant)
    .filter((c) => !c.abort)
    .flatMap((c) =>
      [-1, 1].flatMap((side) =>
        (c.class === '2' ? [-1, 0, 1] : rows).map((row) => ({
          id: `seat:${c.index}:${side}:${row}`,
          compartment: c.index,
          klass: c.class,
          position: point(seatX(c, side), row * 0.67, 1.3 + COACH_SEAT_HEIGHT),
          angle: side < 0 ? 0 : Math.PI,
        })),
      ),
    );
}
export function ccInterior(variant: CcVariant) {
  return ccCells(variant)
    .filter((c) => !c.abort)
    .map((c) => ({
      ...ccPart(
        'interior:' + c.index,
        [-1, 1].flatMap((side) => bench(c, side)),
      ),
      anchors: Object.fromEntries(
        ccSeatSlots(variant)
          .filter((slot) => slot.compartment === c.index)
          .map((slot) => [slot.id, slot.position]),
      ),
    }));
}
function seatX(c: CcCell, side: number) {
  return c.start + c.width / 2 + side * Math.min(0.6, c.width / 2 - 0.24);
}
function bench(c: CcCell, side: number) {
  const x = seatX(c, side),
    top = 1.3 + COACH_SEAT_HEIGHT;
  const color =
    c.class === '1' && c.color === sax3322Green
      ? 0x723e37
      : c.class === '3'
        ? 0x8c7856
        : 0x75634f;
  return [
    ...supports(x),
    ...Array.from({ length: 4 }, (_, i) =>
      box(
        x - 0.21 + i * 0.105,
        -1.25,
        top - 0.035,
        0.095,
        2.5,
        0.035,
        color,
        'platformWood',
      ),
    ),
    ...back(x, side, top, color),
  ];
}

function supports(x: number) {
  return [-0.8, 0.8].map((y) =>
    box(
      x - 0.16,
      y - 0.025,
      1.3,
      0.32,
      0.05,
      COACH_SEAT_HEIGHT - 0.035,
      0x44483c,
    ),
  );
}

function back(x: number, side: number, top: number, color: number) {
  return [0.11, 0.28, 0.45].map((z) =>
    box(
      x + side * 0.21 - 0.024,
      -1.25,
      top + z,
      0.048,
      2.5,
      0.13,
      color,
      'platformWood',
    ),
  );
}
