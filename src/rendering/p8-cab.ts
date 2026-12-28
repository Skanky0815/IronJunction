import { g81Cab } from './g81-cab';
import { stripePanel } from './prussian-stripe';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { p8Component } from './p8-components';
import { p8CabFront } from './p8-cab-front';
import { P8, p8Part } from './p8-spec';
import { tenderFallPlate } from './tender-fall-plate';
import { CAB_FLOOR } from './cab-interior';
function cabPoint(p: ReturnType<typeof point>) {
  const x =
    p.x >= -1.74
      ? p.x
      : p.x <= -2.3
        ? p.x + 0.36
        : -1.74 + ((p.x + 1.74) * 0.2) / 0.56;
  return point(
    -0.25 + ((x + 0.25) * 1.8) / 2.05 - P8.cabShortening,
    p.y,
    p.z + 0.2,
  );
}
const fallPlate = () =>
  p8Part(
    'fall-plate',
    tenderFallPlate({
      hinge: -2.0,
      tip: -2.5,
      hingeZ: 1.405,
      tipZ: 1.398,
      half: 0.5,
    }),
  );
export function p8Cab() {
  return [
    ...p8Component(cabParts(), cabPoint),
    p8Part('cab-floor', [
      box(
        P8.cabRear - 0.02,
        -1.3,
        P8.cabFloorZ - 0.04,
        P8.cabFront - P8.cabRear + 0.02,
        2.6,
        0.04,
        CAB_FLOOR,
        'platformWood',
      ),
    ]),
    fallPlate(),
    ...p8Component([p8Part('cab-front', p8CabFront())], cabPoint),
    p8Part(
      'cab-lining',
      [-1, 1].flatMap((s) =>
        stripePanel(-2.2, -0.29, s * 1.319, 1.29, 2.37, cabPoint),
      ),
    ),
    roofVent(),
    ...p8Component([p8Part('cab-access', access())], entrancePoint),
  ];
}
function cabParts() {
  return g81Cab()
    .filter(
      (p) =>
        ![
          'g81:cab-lining',
          'g81:cab-front',
          'g81:cab-floor',
          'g81:fall-plate',
          'g81:cab-interior',
        ].includes(p.id),
    )
    .map((p) => ({
      ...p,
      shapes: p.shapes.map((s) =>
        s.kind === 'box' && s.color === P8.glass
          ? { ...s, from: { ...s.from, z: 2.5 }, size: { ...s.size, z: 0.77 } }
          : s,
      ),
    }));
}
function roofVent() {
  return p8Part('cab-roof-vent', [
    box(
      -1.59 - P8.cabShortening / 2,
      -0.37,
      3.955,
      0.64,
      0.74,
      0.085,
      P8.black,
    ),
  ]);
}
function access() {
  return [-1, 1].flatMap((s) => [
    tube(
      point(-2.07, s * 1.3, 1.48),
      point(-2.07, s * 1.3, 2.7),
      0.022,
      P8.green,
    ),
    tube(
      point(-1.74, s * 1.33, 2.51),
      point(-1.58, s * 1.33, 2.51),
      0.018,
      P8.greenLight,
    ),
    ...[1.87, 2.43].map((z) =>
      box(-2.045, s * 1.27 - 0.04, z, 0.065, 0.08, 0.07, P8.black),
    ),
    box(-2.035, s * 1.26 - 0.035, 1.48, 0.55, 0.07, 1.18, P8.green),
  ]);
}
const entrancePoint = (p: ReturnType<typeof point>) => point(p.x, p.y, p.z);
