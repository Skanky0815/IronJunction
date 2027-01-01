import { flatRod } from './flat-rod';
import { lentzGear } from './s52o-fittings';
import { S52O, S102, S7, P10 } from '../shared/s3-geometry';
import {
  P42,
  type expressGeometry,
  type ExpressKey,
} from '../shared/s3-geometry';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { G3 as c, g3Part } from './g3-spec';

import { g81Wheel } from './g81-wheel';
import { g81Phase } from './g81-motion-points';
import { flutedRod } from './p8-running-gear';
import { drillingGear } from './s102-drive';
const phaseOffset = (spec: RunningGear, s: number) =>
  (spec === S102 || spec === P10) && s < 0 ? Math.PI / 6 : 0;
type RunningGear = (typeof expressGeometry)[ExpressKey];
export function wheels(rotation: number, moving: boolean, spec: RunningGear) {
  const wheel = (x: number, r: number, parent: string, drive = false) =>
    [-1, 1].flatMap((s) =>
      g81Wheel(
        x,
        r,
        s,
        drive,
        (rotation * spec.radius) / r -
          1.86 +
          (drive ? phaseOffset(spec, s) : 0),
        !moving,
        drive ? ('spokes' in spec ? spec.spokes : 20) : 10,
      ).map((p) => ({ ...p, parent: 'g3:' + parent })),
    );
  return [
    ...insideGear(spec, rotation, moving),
    ...spec.drivers.flatMap((x) => wheel(x, spec.radius, 'engine', true)),
    ...spec.leading.flatMap((x) =>
      wheel(x, 'leadingRadius' in spec ? spec.leadingRadius : 0.5, 'engine'),
    ),
    ...('trailing' in spec
      ? wheel(spec.trailing, spec.trailingRadius, 'engine')
      : []),
    ...spec.tenderAxles.flatMap((x) => wheel(x, 0.5, 'tender')),
    ...[-1, 1].flatMap((s) => motion(s, rotation, spec)),
  ];
}
const steel = c.gearSteel;
function points(s: number, rotation: number, spec: RunningGear) {
  const a = g81Phase(s, rotation - 1.86 + phaseOffset(spec, s)),
    y = s * 1.155;
  const { drivers, radius, stroke } = spec,
    crank = stroke / 2,
    dx = 'drive' in spec ? spec.cylinder.x - 5.6 : spec.leading[0] - 4.5;
  const drive = 'drive' in spec ? spec.drive : 1;
  const pins = drivers.map((x) =>
    point(x + crank * Math.cos(a), s * 0.988, radius + crank * Math.sin(a)),
  );
  const pin = pins[drive];
  const rodLength =
    'rodLength' in spec ? spec.rodLength : 4.38 + dx - drivers[drive];
  const shoe = point(
    pin.x + Math.sqrt(rodLength ** 2 - (pin.z - radius) ** 2),
    y,
    radius,
  );
  const eccentric = spec === P10 ? pins[1] : pin;
  const lever = point(
    eccentric.x + 0.18 * Math.sin(a),
    s * 1.265,
    eccentric.z - 0.18 * Math.cos(a),
  );
  const link = point(3.47 + dx + 0.09 * Math.sin(a), lever.y, 1.31);
  const hangerZ = hangerHeight(spec);
  return { pins, pin, eccentric, y, shoe, lever, link, dx, hangerZ };
}
function motion(s: number, rotation: number, spec: RunningGear) {
  const pose = points(s, rotation, spec);
  const { pins, pin, y, shoe, dx } = pose;
  const pistonX =
    'pistonInset' in spec ? spec.cylinder.x - spec.pistonInset : 5.32 + dx;
  return [
    g3Part(
      'coupling-rods:' + s,
      pins.slice(1).flatMap((p, i) => flutedRod(pins[i], p, s, 0.073, steel)),
    ),
    g3Part('connecting-rod:' + s, [
      ...flutedRod({ ...pin, y }, shoe, s, 0.086, steel),
      ...pins.map((p) =>
        tube(
          { ...p, y: s * 0.85 },
          { ...p, y: p === pin || p === pose.eccentric ? s * 1.28 : s * 1.06 },
          0.084,
          steel,
        ),
      ),
      box(shoe.x - 0.125, y - 0.08, shoe.z - 0.09, 0.25, 0.16, 0.18, steel),
      tube(shoe, point(pistonX, y, shoe.z), 0.042, steel),
      ...(spec === S7 ? [] : spec === S52O ? lentzGear(pose) : valveGear(pose)),
    ]),
  ];
}
function valveGear({
  eccentric: pin,
  shoe,
  lever,
  link,
  dx,
  hangerZ,
}: ReturnType<typeof points>) {
  return [
    flatRod({ ...pin, y: lever.y }, lever, 0.052, steel),
    flatRod(lever, link, 0.035, steel),
    flatRod(link, point(3.47 + dx, lever.y, hangerZ), 0.043, steel),
    flatRod(link, point(5.4 + dx, lever.y, 1.42), 0.03, steel),
    flatRod(shoe, point(shoe.x, lever.y, 0.72), 0.032, steel),
    flatRod(
      point(shoe.x, lever.y, 0.72),
      point(4.81 + dx, lever.y, 0.74),
      0.03,
      steel,
    ),
    flatRod(
      point(4.81 + dx, lever.y, 0.74),
      point(4.75 + dx, lever.y, 1.45),
      0.035,
      steel,
    ),
  ];
}
function hangerHeight(spec: RunningGear) {
  if ('runningBoardZ' in spec) return spec.runningBoardZ - 0.06;
  return spec === P42 ? 1.53 : 1.64;
}
function insideGear(spec: RunningGear, rotation: number, moving: boolean) {
  if (spec === P10) return drillingGear(rotation, moving, P10);
  return spec === S102 ? drillingGear(rotation, moving) : [];
}
