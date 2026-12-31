import { guide, plank } from './loading-skids';
import { beerBarrel } from './beer-barrel';
import { point, type PlacedPart } from './modular/assembly';
import { box, tube } from './platform-primitives';

const start = 1.44,
  end = 3.38,
  radius = 0.302;

export function skids(rise: number): PlacedPart {
  return {
    id: 'gang:skids',
    origin: point(),
    position: point(),
    angle: 0,
    shapes: [
      ...[-0.237, 0.237].flatMap((x) => plank(x, rise, start, end)),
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
    ...guide(point(-(hinge || 1) * 0.89, workerY, z), hand, stride),
  ];
}
