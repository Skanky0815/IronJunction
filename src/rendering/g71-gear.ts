import { compoundCylinder, compoundGuide, compoundRod } from './g72-gear';
import { G71 } from '../shared/g9-geometry';
import { G81 as c, g81Part } from './g81-spec';
import { point as p, type Vec3 } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { g81CrankPin } from './g81-motion-points';
import { flutedRod } from './p8-running-gear';

export function g71Gear(rotation: number, compound = false) {
  return [-1, 1].flatMap((s) => {
    const pins = G71.drivers.map((x) => g81CrankPin(x, s, rotation));
    return [
      g81Part('cylinder:' + s, compound ? compoundCylinder(s) : cylinder(s)),
      g81Part('crosshead-guide:' + s, compound ? compoundGuide(s) : guide(s)),
      g81Part(
        'coupling-rod:' + s,
        pins
          .slice(1)
          .flatMap((b, i) => flutedRod(pins[i], b, s, 0.045, c.gearSteel)),
      ),
      g81Part(
        'connecting-rod:' + s,
        compound ? compoundRod(pins[1], s) : connecting(pins[1], s),
      ),
    ];
  });
}
function cylinder(s: number) {
  const y = s * 1.19,
    at = (x: number) => p(x, y, 0.665);
  return [
    tube(at(6.78), at(7.63), 0.345, c.green),
    box(6.82, y - 0.19, 0.89, 0.76, 0.38, 0.242, c.green),
    ...[6.745, 7.61].map((x) => tube(at(x), at(x + 0.06), 0.354, c.black)),
    tube(at(7.67), at(7.75), 0.19, c.black),
    tube(at(7.75), at(8.39), 0.057, c.black),
    tube(at(8.37), at(8.42), 0.072, c.black),
  ];
}
function guide(s: number) {
  const y = s * 1.19;
  return [
    box(5.22, y - 0.065, 0.88, 1.58, 0.13, 0.057, c.gearSteel),
    box(5.2, y - 0.055, 0.45, 0.065, 0.11, 0.68, c.red),
    box(5.23, y - 0.05, 0.45, 1.57, 0.1, 0.041, c.gearSteel),
  ];
}
function connecting(pin: Vec3, s: number) {
  const y = s * 1.19;
  const cross = p(
    pin.x + Math.sqrt(2.64 ** 2 - (pin.z - 0.665) ** 2),
    y,
    0.665,
  );
  return [
    tube(pin, { ...pin, y }, 0.077, c.gearSteel),
    ...flutedRod({ ...pin, y }, cross, s, 0.055, c.gearSteel),
    box(cross.x - 0.12, y - 0.055, 0.49, 0.24, 0.11, 0.39, c.gearSteel),
    tube(cross, p(6.79, y, 0.665), 0.043, c.gearSteel),
  ];
}
