import { sideBoards } from './loco-running-boards';
import { P8_TENDER_GAP } from '../shared/p8-geometry';
import { p8LeadingBogie } from './p8-leading-bogie';
import { p8Wheels } from './p8-chassis-components';
import { p8TenderBogies } from './p8-tender-bogies';
import { p8FrameStructure } from './p8-frame-cheeks';
import { p8Brakes } from './p8-brakes';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { wagonCoupling } from './goods-wagon-coupling';
import { P8, p8Part } from './p8-spec';
export function p8Frame(rotation = 0) {
  return [...p8FrameSection0(rotation), ...p8FrameSection1()];
}
function p8FrameSection0(rotation: number) {
  return [
    p8Part('engine-frame', engineFrame()),
    ...p8FrameStructure(),
    ...p8Brakes(),
    ...p8Wheels(P8.axles, P8.radius, true, false, rotation),
    ...p8LeadingBogie((rotation * P8.radius) / 0.5),
    ...p8TenderBogies((rotation * P8.radius) / 0.5),
    p8Part(
      'tender-frame',
      [
        box(-8.6, -1.32, 0.9, 6.05, 2.64, 0.37, P8.red),
        box(-8.58, -1.34, 1.27, 6, 2.68, 0.04, P8.black),
      ],
      'tender',
    ),
    ...[-1, 1].map((end) =>
      p8Part(`buffer-beam:${end}`, endBeam(end), end > 0 ? 'engine' : 'tender'),
    ),
  ];
}
function p8FrameSection1() {
  return [
    ...[-1, 1].map((end) =>
      p8Part(
        `coupling:${end}`,
        wagonCoupling(),
        end > 0 ? 'engine' : 'tender',
        point(end > 0 ? P8.front : P8.rear),
      ),
    ),
    p8Part('drawbar', [
      tube(
        point(-2.8 - P8_TENDER_GAP, 0, 1.04),
        point(-1.95, 0, 1.04),
        0.06,
        P8.black,
      ),
    ]),
  ];
}
function engineFrame() {
  return [
    ...sideBoards(
      blackTop(
        box(
          P8.cabFront,
          -1.33,
          P8.deckZ - 0.04,
          8.1 - P8.cabFront,
          2.66,
          0.11,
          P8.red,
        ),
      ),
      0.58,
    ),
    box(-2.06, -1.3, 1.35, P8.cabFront + 2.06, 2.6, 0.055, P8.red),
    blackTop(
      box(8.05, -1.25, 1.16, 0.52 + P8.frontExtension, 2.5, 0.045, P8.red),
    ),
  ];
}
function endBeam(end: number) {
  const x = end > 0 ? P8.front : P8.rear;
  return [
    box(x - 0.08, -1.35, 0.9, 0.16, 2.7, 0.28, P8.red),
    ...[-1, 1].flatMap((s) => [
      tube(
        point(x, s * 0.875, 1.04),
        point(x + end * 0.4, s * 0.875, 1.04),
        0.1,
        P8.red,
      ),
      tube(
        point(x + end * 0.38, s * 0.875, 1.04),
        point(x + end * 0.61, s * 0.875, 1.04),
        0.06,
        P8.black,
      ),
      tube(
        point(x + end * 0.6, s * 0.875, 1.04),
        point(x + end * 0.65, s * 0.875, 1.04),
        0.23,
        P8.black,
      ),
    ]),
  ];
}

const blackTop = (shape: ReturnType<typeof box>) => ({
  ...shape,
  faceStyles: { zMax: { color: P8.black } },
});
