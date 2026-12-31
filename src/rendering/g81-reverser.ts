import { flatRod } from './flat-rod';
import { point } from './modular/assembly';
import { tube } from './platform-primitives';
import { g81ReverserPoints } from './g81-motion-points';
import { G81 } from './g81-spec';
export function g81Reverser(rotation = 0, drive = G81.axles[1]) {
  const p = g81ReverserPoints(rotation, drive);
  return [
    flatRod(p.cab, p.pivot, 0.027, G81.greenLight),
    tube(p.pivot, p.lever, 0.055, G81.red),
    flatRod(p.lever, p.lower, 0.045, G81.green),
    ...[p.cab, p.pivot, p.lever, p.lower].map((v) =>
      tube(
        point(v.x, v.y - 0.045, v.z),
        point(v.x, v.y + 0.045, v.z),
        0.065,
        G81.gearSteel,
      ),
    ),
  ];
}
