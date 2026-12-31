import { flatRod, rodChain } from './flat-rod';
import { point as p, type Part, type Vec3 } from './modular/assembly';
import { tube } from './platform-primitives';
import { T11 as c } from './t11-spec';
import {
  t11CrankPin,
  t11Crosshead,
  t11ValveLink,
  type HeusingerProfile,
} from './t11-kinematics';
import { t11CrossheadShoe, T11_CROSSHEAD } from './t11-crosshead';

type Builder = (id: string, shapes: Part['shapes']) => Part;
export function line(a: Vec3[], color: number, r = 0.019) {
  return a.slice(1).map((v, i) => tube(a[i], v, r, color));
}
export function coupledMotion(
  s: number,
  phase: number,
  drive: HeusingerProfile,
  part: Builder,
  cylinder: number,
  guide = T11_CROSSHEAD,
) {
  const pins = drive.axles.map((x) => t11CrankPin(x, s, phase, drive)),
    head = t11Crosshead(s, phase, drive);
  const v = t11ValveLink(s, phase, drive),
    steel = c.gearSteel;
  return [
    part('rods:' + s, [
      ...rodChain(pins, steel, 0.052),
      ...cranks(pins, s, drive),
      ...pinCaps(pins, s),
      flatRod(p(pins[1].x, s * 1.14, pins[1].z), head, 0.066, steel),
      ...t11CrossheadShoe(head, guide),
      tube(head, p(cylinder, head.y, head.z), 0.05, steel),
    ]),
    valve(s, pins[1], head, v, part, cylinder),
  ];
}
function cranks(pins: Vec3[], s: number, drive: HeusingerProfile) {
  const steel = c.gearSteel;
  return pins.flatMap((q, i) => [
    flatRod(
      p(drive.axles[i], s * 0.895, drive.radius),
      p(q.x, s * 0.895, q.z),
      0.075,
      c.red,
    ),
    tube(
      p(q.x, s * 0.84, q.z),
      p(q.x, s * (i === 1 ? 1.22 : 1.11), q.z),
      0.085,
      steel,
    ),
  ]);
}

function valve(
  s: number,
  pin: Vec3,
  head: Vec3,
  v: ReturnType<typeof t11ValveLink>,
  part: Builder,
  cylinder: number,
) {
  const y = s * 1.2,
    steel = c.gearSteel;
  return part('valve:' + s, [
    ...rodChain([p(pin.x, y, pin.z), ...links(v), head], steel, 0.03),
    tube(v.slide, p(cylinder + 0.03, y, v.slide.z), 0.03, steel),
    ...Object.values(v).map((q) =>
      tube(p(q.x, y - 0.04, q.z), p(q.x, y + 0.04, q.z), 0.05, steel),
    ),
  ]);
}

function links(v: ReturnType<typeof t11ValveLink>) {
  return [v.eccentric, v.bottom, v.pivot, v.joint, v.upper, v.lower, v.union];
}

function pinCaps(pins: Vec3[], s: number) {
  return pins.map((q, i) =>
    tube(
      p(q.x, s * (i === 1 ? 1.22 : 1.11), q.z),
      p(q.x, s * (i === 1 ? 1.24 : 1.13), q.z),
      0.041,
      c.greenLight,
    ),
  );
}
