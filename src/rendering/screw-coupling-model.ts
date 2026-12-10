import { point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';
import { tube } from './platform-primitives';
import { drawHook, drawRestHook, orientedBar } from './screw-coupling-parts';

export type CouplingPose = 'hang' | 'raised';

export const COUPLING_PIVOT_INSET = 0.37;
export const COUPLING_PIN_Z = 1.035;
const PIN_Z = COUPLING_PIN_Z;
const STRAP = 0.16;
const SPINDLE = 0.26;
const SHACKLE = 0.2;
const REST_THROAT = point(-0.15, 0, 0.85);
const NEIGHBOUR_THROAT = point(0.62, 0, 1.065);
const IRON = 0x4b5046;
const DARK = 0x3c4239;
const THREAD = 0x6e6b5c;

type Chain = { pin: Vec3; nut: Vec3; far: Vec3; throat: Vec3 };

export function screwCouplingPart(pose: CouplingPose): Part {
  const chain = pose === 'raised' ? stretched() : stowed();
  return {
    id: `screw-coupling:${pose}`,
    origin: point(),
    shapes: [
      tube(point(-0.28, 0, PIN_Z), point(-0.06, 0, PIN_Z), 0.045, 0x566052),
      ...drawHook(),
      ...drawRestHook(),
      tube(point(0, -0.1, PIN_Z), point(0, 0.1, PIN_Z), 0.022, DARK),
      ...[-1, 1].flatMap((s) =>
        orientedBar(chain.pin, chain.nut, 0.05, 0.018, s * 0.07, IRON),
      ),
      ...nut(chain.nut, chain.far, 0.08),
      tube(chain.nut, chain.far, 0.022, THREAD),
      ...nut(chain.far, chain.nut, 0.065),
      ...shackle(chain.far, chain.throat),
      ...handle(chain.nut, chain.far, pose),
    ],
  };
}

function stretched(): Chain {
  const pin = point(0, 0, PIN_Z),
    d = unit(sub(NEIGHBOUR_THROAT, pin));
  const nut = add(pin, scale(d, STRAP));
  return {
    pin,
    nut,
    far: add(nut, scale(d, SPINDLE)),
    throat: NEIGHBOUR_THROAT,
  };
}

function stowed(): Chain {
  const pin = point(0, 0, PIN_Z),
    nut = point(0, 0, PIN_Z - STRAP);
  return {
    pin,
    nut,
    far: meeting(nut, SPINDLE, REST_THROAT, SHACKLE),
    throat: REST_THROAT,
  };
}

function meeting(a: Vec3, ra: number, b: Vec3, rb: number): Vec3 {
  const d = Math.hypot(b.x - a.x, b.z - a.z),
    along = (ra * ra - rb * rb + d * d) / (2 * d),
    across = Math.sqrt(Math.max(0, ra * ra - along * along));
  const ux = (b.x - a.x) / d,
    uz = (b.z - a.z) / d;
  const at = (k: number) =>
    point(
      a.x + ux * along + k * uz * across,
      0,
      a.z + uz * along - k * ux * across,
    );
  const [one, two] = [at(1), at(-1)];
  return one.z < two.z ? one : two;
}

function nut(at: Vec3, toward: Vec3, trunnion: number) {
  const d = scale(unit(sub(toward, at)), 0.045);
  return [
    ...orientedBar(sub(at, d), add(at, d), 0.075, 0.09, 0, DARK),
    tube(
      point(at.x, -trunnion - 0.015, at.z),
      point(at.x, trunnion + 0.015, at.z),
      0.02,
      IRON,
    ),
  ];
}

function shackle(far: Vec3, throat: Vec3) {
  const side = (s: number, p: Vec3) => point(p.x, s * 0.065, p.z);
  return [
    ...[-1, 1].map((s) => tube(side(s, far), side(s, throat), 0.017, IRON)),
    tube(side(-1, throat), side(1, throat), 0.02, IRON),
  ];
}

function handle(nut: Vec3, far: Vec3, pose: CouplingPose) {
  const mid = scale(add(nut, far), 0.5),
    d = unit(sub(far, nut));
  const down = point(d.z, 0, -d.x),
    rod =
      pose === 'raised'
        ? unit(point(d.x, -0.35, d.z + 0.2))
        : unit(point(down.x * 0.83, -0.55, down.z * 0.83));
  const end = add(mid, scale(rod, 0.2));
  return [
    tube(sub(mid, scale(d, 0.03)), add(mid, scale(d, 0.03)), 0.034, DARK),
    tube(mid, end, 0.012, IRON),
    tube(end, add(end, scale(rod, 0.05)), 0.03, DARK),
  ];
}

const add = (a: Vec3, b: Vec3) => point(a.x + b.x, a.y + b.y, a.z + b.z);
const sub = (a: Vec3, b: Vec3) => point(a.x - b.x, a.y - b.y, a.z - b.z);
const scale = (a: Vec3, k: number) => point(a.x * k, a.y * k, a.z * k);
const unit = (a: Vec3) => scale(a, 1 / Math.hypot(a.x, a.y, a.z));

export function couplingStrokePart(pose: CouplingPose): Part {
  const pin = point(0, 0, PIN_Z),
    end = pose === 'raised' ? NEIGHBOUR_THROAT : point(0.05, 0, PIN_Z - 0.25);
  return {
    id: `screw-coupling-stroke:${pose}`,
    origin: point(),
    shapes: [tube(pin, end, 0.035, IRON)],
  };
}
