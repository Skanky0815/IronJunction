import { stripePanel } from './prussian-stripe';
import { sideBoards } from './loco-running-boards';
import { smokeboxSaddle, equipment } from './g10l-equipment';
import { G10L as g } from '../shared/g10l-geometry';
import { point as p, type Part } from './modular/assembly';
import { CAB_FLOOR } from './cab-interior';
import { box, tube, surface } from './platform-primitives';
import { G81 as c, g81Part } from './g81-spec';
import { endBeam } from './g81-frame';
import { g81TenderChassis } from './g81-tender-chassis';
import { g81Couplings } from './g81-couplings';
import { lamp } from './g81-details';
import { P8 } from './p8-spec';
import { p8Boiler } from './p8-boiler';
import { p8Component } from './p8-components';
import { p8Cab } from './p8-cab';
import { p8Equipment } from './p8-equipment';
import { tenderFallPlate } from './tender-fall-plate';

export function shiftedPart(part: Part, dx: number): Part {
  return { ...part, origin: { ...part.origin, x: part.origin.x + dx } };
}
const front = c.front + g.extension;
const rear = P8.cabRear + g.cabShift;
const cab = P8.cabFront + g.cabShift + g.cabExtension;
export function g10lFrame() {
  return [
    g81Part('frame', [
      ...[-1, 1].flatMap(frameSide),
      ...sideBoards(
        box(cab, -1.37, 1.535, 8.15 - cab, 2.74, 0.025, c.black),
        0.59,
      ),
      box(8.15, -1.35, 1.18, front - 8.07, 2.7, 0.035, c.black),
      box(8.12, -1.35, 1.18, 0.04, 2.7, 0.38, c.black),
    ]),
    cabFloor(),
    g81Part('front-buffer-beam', endBeam(front, 1)),
    g81Part('drawbar', [
      tube(p(-2.911, 0, 1.04), p(-2.44, 0, 1.04), 0.07, c.black),
    ]),
    g81Part('tender-frame', g81TenderChassis(), 'tender'),
    g81Part('rear-buffer-beam', endBeam(c.rear, -1), 'tender'),
    ...g81Couplings().map((part) =>
      part.parent === 'g81:engine' ? shiftedPart(part, g.extension) : part,
    ),
  ];
}
function frameWeb(y: number) {
  const profile = [
    [rear, 1.06],
    [-0.81, 1.06],
    [-0.74, 0.56],
    [8.14, 0.56],
    [8.14, 1.535],
    [rear, 1.535],
  ];
  const edge = (offset: number) => profile.map(([x, z]) => p(x, y + offset, z));
  const a = edge(-0.065),
    b = edge(0.065);
  return [
    ...[
      [0, 1, 4, 5],
      [1, 2, 3, 4],
    ].flatMap((indices) => [
      surface(
        indices.map((i) => a[i]),
        c.red,
      ),
      surface(indices.map((i) => b[i]).reverse(), c.red),
    ]),
    ...a.map((q, i) => {
      const next = (i + 1) % a.length;
      return surface([q, b[i], b[next], a[next]], c.red);
    }),
  ];
}
function frameSide(s: number) {
  return [
    ...frameWeb(s * 0.57),
    box(rear, s * 1.335 - 0.035, 1.535, cab - rear, 0.07, 0.025, c.black),
    box(8.14, s * 0.57 - 0.065, 0.9, front - 8.14, 0.13, 0.28, c.red),
    box(-2.61, s * 1.3 - 0.07, 1.48, 10.76, 0.14, 0.055, c.red),
    ...g.axles.map((x) =>
      box(x - 0.36, s * 0.62 - 0.06, 1.22, 0.72, 0.12, 0.17, c.darkRed),
    ),
    ...g.axles
      .slice(1)
      .map((x) =>
        box(
          x - g.axleSpacing / 2 - 0.04,
          s * 0.77 - 0.06,
          0.41,
          0.08,
          0.12,
          1.08,
          c.black,
        ),
      ),
  ];
}
export function g10lBody() {
  return [
    ...p8Boiler(cab, smokeboxSaddle())
      .filter(
        (part) =>
          ![
            'p8:sand-box:0',
            'p8:sand-lid',
            'p8:firebox',
            'p8:boiler-bands',
          ].includes(part.id),
      )
      .map((part) =>
        part.id === 'p8:steam-dome' ? shiftedPart(part, 0.38) : part,
      ),
    ...cabShell(),
    ...p8Equipment().filter((part) =>
      /:(handrail-supports|valves-whistle)$/.test(part.id),
    ),
    ...equipment(),
    firebox(),
    gangway(),
    ...[-1, 1].map((s) => shiftedPart(lamp(1, s), g.extension)),
  ];
}
function firebox() {
  return g81Part('firebox', [
    box(cab, -0.7, 1.56, 1.7 - cab, 1.4, 1.11, c.green),
    box(cab - 0.55, -0.7, g.deckZ, 0.55, 1.4, 2.67 - g.deckZ, c.black),
  ]);
}
function gangway() {
  return g81Part(
    'fall-plate',
    tenderFallPlate({
      hinge: -2.55,
      tip: -3.15,
      hingeZ: g.deckZ,
      tipZ: g.deckZ,
      half: 0.5,
    }),
  );
}

function cabFloor() {
  return g81Part('cab-floor', [
    box(
      rear,
      -1.3,
      g.deckZ - 0.04,
      cab - rear,
      2.6,
      0.04,
      CAB_FLOOR,
      'platformWood',
    ),
  ]);
}

function cabShell() {
  const shell = p8Cab().filter(
    (part) =>
      ![
        'p8:fall-plate',
        'p8:cab-access',
        'p8:cab-floor',
        'p8:cab-lining',
      ].includes(part.id),
  );
  const lift = g.deckZ - 1.43;
  const frontPillar = P8.cabFront - 0.09;
  const walls = p8Component(shell, ({ x, y, z }) => {
    const advance = x > frontPillar ? g.cabExtension : 0;
    return p(x + g.cabShift + advance, y, z < g.deckZ ? z + lift : z);
  });
  return [
    ...walls,
    g81Part(
      'cab-lining',
      [-1, 1].flatMap((s) =>
        stripePanel(rear + 0.08, cab - 0.045, s * 1.319, g.deckZ + 0.07, 2.57),
      ),
    ),
  ];
}
