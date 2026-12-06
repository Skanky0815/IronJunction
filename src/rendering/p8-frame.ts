import { p8LeadingBogie } from './p8-leading-bogie';
import { p8Wheels, p8Bogie } from './p8-chassis-components';
import { p8FrameStructure } from './p8-frame-cheeks';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { wagonCoupling } from './goods-wagon-coupling';
import { P8, p8Part } from './p8-spec';
export function p8Frame() {
  return [...p8FrameSection0(), ...p8FrameSection1()];
}
function p8FrameSection0() {
  return [
    p8Part('engine-frame', engineFrame()),
    ...p8FrameStructure(),
    ...p8Wheels(P8.axles, P8.radius, true),
    ...p8LeadingBogie(),
    ...p8Wheels(P8.tenderAxles, 0.5, false, true),
    ...[-7.05, -3.85].map((x) =>
      p8Part(`tender-bogie:${x}`, p8Bogie(x, 1.8), 'tender'),
    ),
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
        wagonCoupling(end),
        end > 0 ? 'engine' : 'tender',
        point(end > 0 ? P8.front : P8.rear),
      ),
    ),
    p8Part('drawbar', [
      tube(point(-2.8, 0, 1.04), point(-1.95, 0, 1.04), 0.06, P8.black),
    ]),
  ];
}
function engineFrame() {
  return [
    ...[-1, 1].flatMap((s) => [
      box(-0.3, s * 1.2 - 0.13, P8.deckZ, 8.4, 0.26, 0.045, P8.red),
      box(-0.3, s * 1.2 - 0.13, P8.deckZ + 0.045, 8.4, 0.26, 0.025, P8.black),
    ]),
    box(-2.06, -1.3, 1.35, 1.85, 2.6, 0.08, P8.red),
    box(8.05, -1.25, 1.16, 0.52 + P8.frontExtension, 2.5, 0.045, P8.black),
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
