import { brakeCabGlass } from './brake-cab-interior';
import { pw3SideHandrails } from './pw3-details';
import { box, tube } from './platform-primitives';
import { point } from './modular/assembly';
import { pw3Porthole } from './pw3-porthole';
import { PW, pwPart, pwTailMount } from './pw-spec';
import { PW_WINDOWS } from './pw-body';

export function pwFittings() {
  return [
    pwPart('raised-bulkhead', bulkhead()),
    observationWindow(),
    ...[-1, 1].map((end) => pwPart('end-bracing:' + end, endBracing(end))),
    ...[-1, 1].map((side) => pwPart('side-detail:' + side, sideDetails(side))),
    ...[-1, 1].map((end) => pwPart('lamp-sockets:' + end, lampSockets(end))),
    pwPart('flue', flue()),
  ];
}
function bulkhead() {
  return [
    ...bulkheadPanels(),
    ...[-0.8, 0.25].flatMap((y) => [
      ...brakeCabGlass(point(PW.cabEnd, y, 3.55), 0.55, 0.19, 'x'),
      ...[y - 0.025, y + 0.55].map((at) =>
        box(PW.cabEnd + 0.06, at, 3.52, 0.035, 0.025, 0.25, PW.trim),
      ),
      ...[3.52, 3.74].map((z) =>
        box(PW.cabEnd + 0.06, y - 0.025, z, 0.035, 0.6, 0.025, PW.trim),
      ),
    ]),
    ...[-1.35, 1.3].map((y) =>
      box(PW.cabEnd + 0.06, y, 3.25, 0.035, 0.05, 0.57, PW.trim),
    ),
  ];
}
function observationWindow() {
  const shared = pw3Porthole();
  return {
    ...shared,
    id: 'pw:end-porthole',
    parent: 'pw',
    origin: point(-PW.end - 0.043, -0.8, 3.64),
    shapes: shared.shapes.map((shape) =>
      shape.kind === 'surface'
        ? { ...shape, alpha: shape.color === 0x728c92 ? 0.18 : 0.35 }
        : shape,
    ),
  };
}
function endBracing(end: number) {
  const top = end < 0 ? PW.cabEaves : PW.eaves,
    offset = end < 0 ? 0.45 : 0.7;
  return [-offset, offset].map((y) =>
    box(
      end * (PW.end + 0.065) - 0.025,
      y - 0.035,
      PW.floor,
      0.05,
      0.07,
      top - PW.floor,
      PW.trim,
    ),
  );
}
function sideDetails(side: number) {
  const y = side * 1.47;
  return [
    ...[PW_WINDOWS[1]].flatMap((w) =>
      Array.from({ length: Math.floor(w.width / 0.11) }, (_, i) => {
        const x = w.x + ((i + 1) * w.width) / (Math.floor(w.width / 0.11) + 1);
        return tube(
          point(x, y, w.bottom + 0.02),
          point(x, y, w.top - 0.02),
          0.008,
          0xa3a59a,
        );
      }),
    ),
    ...pw3SideHandrails(
      side,
      [
        [-2.55, -0.9],
        [1.05, 3.38],
      ],
      PW.step,
    ),
    ...[-3.44, -2.5].map((x) =>
      tube(point(x, y, 1.5), point(x, y, 2.25), 0.018, PW.iron),
    ),
    ...[-1, 1].map((e) =>
      box(e * 3.4 - 0.1, y - 0.02, 1.05, 0.2, 0.04, 0.14, 0x535447),
    ),
  ];
}
function lampSockets(end: number) {
  return [-1, 1].flatMap((side) => {
    const p = pwTailMount(end, side);
    return [
      box(p.x - 0.03, p.y - 0.04, p.z - 0.16, 0.06, 0.08, 0.14, PW.iron),
      tube(
        point(p.x, p.y, p.z - 0.02),
        point(p.x, p.y, p.z + 0.07),
        0.022,
        PW.iron,
      ),
    ];
  });
}
function flue() {
  return [
    tube(point(-0.4, 0.5, 3.5), point(-0.4, 0.5, 3.87), 0.047, PW.iron),
    tube(point(-0.4, 0.5, 3.85), point(-0.4, 0.5, 3.91), 0.085, 0x4e5148),
  ];
}

function bulkheadPanels() {
  const panel = (y: number, width: number, z: number, height: number) =>
    box(PW.cabEnd - 0.045, y, z, 0.09, width, height, PW.paint, 'coachPaint');
  return [
    ...[
      [-1.35, 0.55],
      [-0.25, 0.5],
      [0.8, 0.55],
    ].map(([y, width]) => panel(y, width, 3.25, 0.57)),
    panel(-0.8, 1.6, 3.25, 0.3),
    panel(-0.8, 1.6, 3.74, 0.08),
  ];
}
