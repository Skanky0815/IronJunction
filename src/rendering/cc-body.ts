import { ccAbort } from './cc-abort';
import { ccHandrails } from './cc-handrails';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { ccWindow } from './cc-window';
import { ccDoor } from './cc-doors';
import { saxTwo, ccPart, ccCells, ccDimensions } from './cc-spec';
import type { CcCell, CcVariant } from './cc-spec';

export function ccBody(variant: CcVariant) {
  const cells = ccCells(variant),
    extra = ccDimensions(variant).extension;
  return [-1, 1].flatMap((side) => [
    ccPart('sill:' + side, [
      box(
        -8.55 - extra,
        side * 1.4 - 0.045,
        1.3,
        17.1 + extra * 2,
        0.09,
        0.17,
        saxTwo(variant) ? cells[0].color : 0x303d32,
        saxTwo(variant) ? 'coachPaint' : undefined,
      ),
    ]),
    ...bodyEnds(cells, side, extra, saxTwo(variant) ? 8.55 : 7.74),
    ccHandrails(cells, side, extra, saxTwo(variant) ? 8.49 : 7.7),
    ...abortSeparators(cells, side, variant),
    ...cells.flatMap((cell) => [
      cellWall(cell, side),
      cell.abort ? ccAbort(cell, side) : ccDoor(cell, side),
    ]),
  ]);
}
function cellWall(c: CcCell, side: number) {
  const y = side * 1.4 - 0.045,
    end = c.start + c.width;
  const spans = c.abort
    ? [
        [c.start, c.x - 0.34],
        [c.x + 0.34, end],
      ]
    : [
        [c.start, c.x - (c.windowLeft ? 0.63 : 0.41)],
        [c.x - 0.41, c.x - 0.34],
        [c.x + 0.34, c.x + 0.41],
        [c.x + (c.windowRight ? 0.63 : 0.41), end],
      ];
  return ccPart('cell:' + side + ':' + c.index, [
    ...lowerPanels(c, side),
    box(c.start, y, 3.03, c.width, 0.09, 0.33, c.color, 'coachPaint'),
    ...spans
      .filter(([a, b]) => b - a > 1e-6)
      .map(([a, b]) =>
        box(a, y, 2.09, b - a, 0.09, 0.94, c.color, 'coachPaint'),
      ),
    ...cellWindows(c, side),
    ...cellRails(c, side),
    ...(c.separators && c.index > 0
      ? [box(c.start, side * 1.475 - 0.012, 1.47, 0.024, 0.024, 1.88, 0x343e31)]
      : []),
    ...(c.class === '1' ? classLines(c, side) : []),
  ]);
}
function cellWindows(c: CcCell, side: number) {
  if (c.abort) return [];
  return [
    ...(c.windowLeft ? ccWindow(c.x - 0.63, side, 0.22) : []),
    ...(c.windowRight ? ccWindow(c.x + 0.41, side, 0.22) : []),
  ];
}
function cellRails(c: CcCell, side: number) {
  if (c.abort) return [];
  const x = c.x - side * 0.425,
    y = side * 1.54;
  return [tube(point(x, y, 1.57), point(x, y, 1.86), 0.012, 0x252a27)];
}
function classLines(c: CcCell, side: number) {
  const y = side * 1.49;
  return [
    ...[c.start + 0.03, c.start + c.width - 0.03].map((x) =>
      box(x, y, 1.49, 0.018, 0.012, 1.82, 0xc2aa58),
    ),
    ...[1.49, 3.29].map((z) =>
      box(c.start + 0.03, y, z, c.width - 0.06, 0.012, 0.018, 0xc2aa58),
    ),
  ];
}

function endPanel(
  id: string,
  side: number,
  x: number,
  width: number,
  color: number,
) {
  return ccPart(id + '-panel:' + side, [
    box(x, side * 1.4 - 0.045, 1.47, width, 0.09, 1.89, color, 'coachPaint'),
  ]);
}

function lowerPanels(c: CcCell, side: number) {
  const spans = [
    [c.start, c.x - 0.34],
    [c.x + 0.34, c.start + c.width],
  ];
  return spans.map(([a, b]) =>
    box(a, side * 1.4 - 0.045, 1.47, b - a, 0.09, 0.62, c.color, 'coachPaint'),
  );
}

function bodyEnds(cells: CcCell[], side: number, extra: number, front: number) {
  const first = cells[0],
    last = cells.at(-1)!;
  return [
    endPanel(
      'rear',
      side,
      -8.55 - extra,
      first.start + 8.55 + extra,
      first.color,
    ),
    ...(front + extra - last.start - last.width > 1e-6
      ? [
          endPanel(
            'front',
            side,
            last.start + last.width,
            front + extra - last.start - last.width,
            last.color,
          ),
        ]
      : []),
  ];
}

function abortSeparators(cells: CcCell[], side: number, variant: CcVariant) {
  if (variant === 'cc') return [];
  return cells
    .filter((c) => c.abort && c.class !== '3')
    .map((c) => {
      const left = (cells[c.index - 1].x + 0.63 + c.x - 0.24) / 2;
      const right = (c.x + 0.24 + cells[c.index + 1].x - 0.63) / 2;
      return ccPart(
        'abort-separators:' + side + ':' + c.index,
        [left, right].map((x) =>
          box(
            x - 0.012,
            side * 1.475 - 0.012,
            1.47,
            0.024,
            0.024,
            1.88,
            0x343e31,
          ),
        ),
      );
    });
}
