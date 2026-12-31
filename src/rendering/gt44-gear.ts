import { flatRod } from './flat-rod';
import { frame, crossMembers, frontPlatform } from './gt44-frame';
import { cylinderBody } from './gt44-front';
import { GT44 } from '../shared/gt44-geometry';
import { LOCO_PAINT as c } from './loco-paint';
import { GT44_PAINT, wheelFinish, lampFinish } from './gt44-paint';
import {
  point as p,
  transform,
  type Part,
  type Vec3,
} from './modular/assembly';
import { box, tube } from './platform-primitives';
import { t11Wheel } from './t11-wheel';
import { t11CrankPin, t11Crosshead, t11ValveLink } from './t11-kinematics';
import { t3BufferBeam } from './t3-buffer-beam';
import { lampShapes } from './loco-lamp-shapes';
import { COUPLING_PIN_Z, COUPLING_PIVOT_INSET } from './screw-coupling-model';

export const sides = [-1, 1];
const { radius, spacing } = GT44;
const iron = 0x494941;
const { rod: steel, pin, green: wheel } = GT44_PAINT;
const gear = {
  axles: GT44.axles,
  radius,
  pivotX: -3.19,
  pivotZ: 1.13,
  connectingLength: 3.26,
  pistonZ: radius,
  unionZ: 0.39,
  slideZ: 1.08,
  eccentricLength: 1.43,
  combinationLength: 2.08,
};
export const part = (
  name: string,
  shapes: Part['shapes'],
  origin = p(),
  parent = 'gt44',
): Part => ({
  id: 'gt44:' + name,
  parent,
  origin,
  shapes,
});
const offset = (end: number) => (end > 0 ? spacing : 0);
const rotation = (end: number, phase: number) =>
  phase + (end > 0 ? Math.PI / 4 : 0);
function rods(s: number, phase: number) {
  const pins = gear.axles.map((x) => t11CrankPin(x, s, phase, gear));
  const head = t11Crosshead(s, phase, gear);
  return [
    flatRod(pins[0], pins[3], 0.045, steel),
    flatRod({ ...pins[1], y: head.y }, head, 0.055, steel),
    tube(head, p(-0.49, head.y, radius), 0.034, steel),
    box(head.x - 0.09, head.y - 0.055, radius - 0.095, 0.18, 0.11, 0.19, iron),
    ...pins.flatMap((q, i) => [
      tube(
        { ...q, y: s * 0.86 },
        { ...q, y: s * (i === 1 ? 1.21 : 1.11) },
        0.077,
        iron,
      ),
      flatRod(
        { ...q, y: s * 0.894 },
        p(gear.axles[i], s * 0.894, radius),
        0.062,
        wheel,
      ),
      tube({ ...q, y: s * 1.04 }, { ...q, y: s * 1.115 }, 0.049, pin),
    ]),
    ...valve(s, phase),
  ];
}
function valve(s: number, phase: number) {
  const { eccentric, pivot, bottom, joint, upper, lower, union, slide } =
    t11ValveLink(s, phase, gear);
  const y = s * 1.2;
  return [
    flatRod(
      { ...t11CrankPin(gear.axles[1], s, phase, gear), y },
      eccentric,
      0.033,
      steel,
    ),
    flatRod(eccentric, bottom, 0.026, steel),
    flatRod(bottom, joint, 0.048, iron),
    flatRod(joint, upper, 0.028, steel),
    flatRod(upper, lower, 0.03, steel),
    flatRod(lower, union, 0.025, steel),
    flatRod(union, t11Crosshead(s, phase, gear), 0.032, iron),
    tube(slide, p(-0.54, y, slide.z), 0.03, steel),
    ...[eccentric, bottom, pivot, joint, upper, lower, union].map((q) =>
      tube({ ...q, y: y - 0.04 }, { ...q, y: y + 0.04 }, 0.046, iron),
    ),
  ];
}
function cylinderDrain(s: number, end: number) {
  const outlet = end > 0 ? GT44.cylinder : GT44.rearCylinder;
  return p(outlet.x - offset(end), s * outlet.y, outlet.z);
}

function cylinder(s: number, end: number) {
  const drain = cylinderDrain(s, end);
  const at = (x: number, z: number) => p(x, s * 1.14, z);
  return [
    ...cylinderBody(s, end > 0),
    tube(p(drain.x, drain.y - s * 0.1, drain.z + 0.09), drain, 0.04, iron),
    ...[0.476, 0.74].map((z) =>
      tube(at(-1.92, z), at(end > 0 ? -0.95 : -0.66, z), 0.034, iron),
    ),
    tube(at(-1.92, 0.44), at(-1.92, 1.42), 0.04, c.black),
    tube(at(-3.19, 1.13), at(-3.19, 1.4), 0.055, iron),
  ];
}
function beamShapes(end: number) {
  return [
    ...t3BufferBeam(end).shapes.map((q) =>
      q.color === c.red ? { ...q, color: c.black } : q,
    ),
    box(-0.08, -1.33, 1.18, 0.16, 2.66, 0.2, c.black),
    ...(end > 0 ? frontPlatform() : []),
    ...sides.flatMap((s) => [
      tube(
        p(-0.18 * end, s * 0.58, 1.06),
        p(-0.11 * end, s * 0.58, 0.18),
        0.045,
        c.black,
      ),
      box(-0.11 * end - 0.09, s * 0.58 - 0.11, 0.15, 0.18, 0.22, 0.06, c.black),
    ]),
  ];
}
function engine(end: number, phase: number, bend: number) {
  const name = end > 0 ? 'front' : 'rear',
    parent = 'gt44:' + name;
  const origin = p(offset(end));
  const make = (key: string, shapes: Part['shapes'], at = origin) =>
    part(name + ':' + key, shapes, at, parent);
  const beam = end * 8.1;
  return [
    { ...part(name, []), yaw: end > 0 ? bend : 0 },
    make('cross-members', crossMembers(end), p()),
    make('beam', beamShapes(end), p(beam)),
    make('lamps', lampShapes(end * 7.99, 1.47).map(lampFinish), p()),
    ...sides.flatMap((s) => [
      make('frame:' + s, frame(s, end, gear.axles)),
      make('cylinder:' + s, cylinder(s, end)),
      make('rods:' + s, rods(s, phase)),
      ...gear.axles.flatMap((x) =>
        t11Wheel(x, radius, s, true, phase, true, x === gear.axles[1]).map(
          (q) =>
            make(q.id.slice(4), q.shapes.map(wheelFinish), p(x + origin.x)),
        ),
      ),
    ]),
  ];
}
export const chassis = (phase: number, bend: number) =>
  sides.flatMap((end) => engine(end, rotation(end, phase), bend));

function running(
  a: Record<string, Vec3>,
  end: number,
  bend: number,
  phase: number,
) {
  const turn = (q: Vec3) => transform(q, p(), end > 0 ? bend : 0);
  const local = (q: Vec3) => turn({ ...q, x: q.x + offset(end) });
  const half = GT44.length / 2;
  a['coupling:' + end] = turn(
    p(end * (half - COUPLING_PIVOT_INSET), 0, COUPLING_PIN_Z),
  );
  a['couplingTrigger:' + end] = turn(p(end * half, 0, COUPLING_PIN_Z));
  for (const s of sides) {
    a['buffer:' + end + ':' + s] = turn(p(end * half, s * 0.875, 1.04));
    a['light:' + end + ':' + s] = turn(p(end * 8.095, s * 0.95, 1.84));
    a['lamp:' + end + ':' + s] = turn(p(end * 7.99, s * 0.95, 1.84));
    a['drain:' + end + ':' + s] = local(cylinderDrain(s, end));
    a['cross:' + end + ':' + s] = local(t11Crosshead(s, phase, gear));
    gear.axles.forEach((x, i) => {
      const n = i + (end > 0 ? 4 : 0);
      a['axle:' + n] = local(p(x, 0, radius));
      a['wheel:' + n + ':' + s] = local(p(x, s * 0.7175));
      a['pin:' + n + ':' + s] = local(t11CrankPin(x, s, phase, gear));
    });
  }
}
export function gt44Anchors(phase = 0, bend = 0) {
  const a: Record<string, Vec3> = {
    chimney: GT44.chimney,
    'smokebox:hinge': GT44.doorHinge,
    'crew:driver-rest': p(-4.26, 1.46, 2.77),
    'crew:driver': p(-4.51, 0.79, 1.47),
    'crew:fireman': p(-4.51, -0.79, 1.47),
    coal: GT44.coal,
    sand: GT44.sand,
    'pivot:front': p(0, 0, 1.1),
  };
  for (const s of sides) {
    running(a, s, bend, rotation(s, phase));
    a['water:' + s] = GT44.water(s);
    a['coal:' + s] = GT44.lid(s);
    a['step:' + s] = a['shunter:' + s] = { ...GT44.step, y: s * GT44.step.y };
  }
  return a;
}
