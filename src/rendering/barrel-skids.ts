import { elbow, jacket } from './loading-posture';
import { beerBarrel } from './beer-barrel';
import { point, type PlacedPart } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { placedPersonnel } from './personnel-model';
import { brakemanPose } from './personnel-poses';

const start = 1.44,
  end = 3.38,
  radius = 0.302;

function plank(x: number, rise: number) {
  const at = (d: number, y: number, depth: number) =>
    point(x + d, y, (rise * (end - y)) / (end - start) - depth);
  const corners = (depth: number) => [
    at(-0.08, start, depth),
    at(0.08, start, depth),
    at(0.08, end, depth),
    at(-0.08, end, depth),
  ];
  const top = corners(0),
    bottom = corners(0.075);
  return [
    surface(top, 0xb0834d, 'timber'),
    surface(bottom, 0x684525, 'timber'),
    ...top.map((p, i) => {
      const j = (i + 1) % 4;
      return surface([p, top[j], bottom[j], bottom[i]], 0x895f36, 'timber');
    }),
  ];
}

export function skids(rise: number): PlacedPart {
  return {
    id: 'gang:skids',
    origin: point(),
    position: point(),
    angle: 0,
    shapes: [
      ...[-0.237, 0.237].flatMap((x) => plank(x, rise)),
      box(-0.39, end - 0.1, -0.01, 0.78, 0.1, 0.11, 0x64482e, 'timber'),
    ],
  };
}

const cask = beerBarrel(0, 0, 0).map((s) => ({
  ...s,
  from: point(s.from.z - 0.415, 0, 0),
  to: point(s.to.z - 0.415, 0, 0),
}));

function rollingBarrel(y: number, z: number, angle: number): PlacedPart {
  const at = (x: number, r: number, a = angle) =>
    point(x, r * Math.sin(a), r * Math.cos(a));
  const bung = at(0, 0.29);
  return {
    id: 'gang:rolling-barrel',
    origin: point(),
    position: point(0, y, z),
    angle: 0,
    shapes: [
      ...cask,
      tube(bung, at(0, 0.302), 0.041, 0x5d3925),
      ...[-1, 1].flatMap((s) => [
        tube(at(s * 0.417, 0), at(s * 0.417, 0.208), 0.012, 0x66442a),
        tube(at(s * 0.417, 0), at(s * 0.417, -0.208), 0.012, 0x66442a),
      ]),
    ],
  };
}

function guide(
  side: number,
  y: number,
  z: number,
  height: number,
  stride: number,
) {
  const p = brakemanPose();
  const bend = Math.max(0, Math.min(1, (1.11 - height) / 0.6));
  const tilt = 0.12 + 0.58 * bend;
  p.hip = point(-0.15 * bend, 0, 0.86 - 0.29 * bend);
  const spine = (d: number) =>
    point(p.hip.x + d * Math.sin(tilt), 0, p.hip.z + d * Math.cos(tilt));
  p.shoulder = spine(0.54);
  p.head = spine(0.78);
  for (const i of [0, 1]) {
    const sign = i === 0 ? -1 : 1;
    const foot = sign * 0.06;
    const step = sign * (0.16 + 0.1 * bend + Math.sin(stride) * 0.09);
    p.feet[i] = point(foot, step, Math.max(0, sign * Math.cos(stride)) * 0.045);
    p.knees[i] = point(foot * 0.5 + 0.22 * bend, step, 0.45 - bend * 0.055);
    p.hands[i] = point(0.49, sign * 0.17, height);
    p.elbows[i] = elbow(p, sign, p.hands[i]);
  }
  const at = point(side * 0.89, y, z);
  const parts = placedPersonnel('brakeman', at, side > 0 ? Math.PI : 0, p);
  for (const part of parts)
    if (part.id.endsWith(':torso')) part.shapes = jacket(p, 'brakeman');
  return parts;
}

export function rollBarrel(
  elapsed: number,
  loading: boolean,
  hinge: number,
  z: number,
  rise: number,
) {
  const u = (elapsed % 6) / 6;
  const t = loading ? 1 - u : u;
  const f = Math.min(1, Math.max(0, (t - 0.06) / 0.54));
  const progress = f * f * (3 - 2 * f);
  const slope = Math.atan2(rise, end - start);
  const travel = ((end - start - 0.29) / Math.cos(slope)) * progress;
  const y = start + travel * Math.cos(slope) + radius * Math.sin(slope);
  const h = rise - travel * Math.sin(slope) + radius * Math.cos(slope);
  const back = Math.min(1, Math.max(0, (t - 0.66) / 0.32));
  const workerY = Math.max(1.84, y) - back * (y - 1.84);
  const grip = Math.min(1.78, h + 0.19);
  const ready = Math.min(1.78, rise + radius * Math.cos(slope) + 0.19);
  const hand =
    grip +
    (0.97 - grip) * Math.min(1, back * 4) +
    (ready - 0.97) * Math.max(0, back * 4 - 3);
  const stride = (progress + back) * Math.PI * 4;
  return [
    rollingBarrel(y, z + h, travel / radius),
    ...guide(-(hinge || 1), workerY, z, hand, stride),
  ];
}
