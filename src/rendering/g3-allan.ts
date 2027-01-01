import { G3, g3Part } from './g3-spec';
import { t11Phase } from './t11-kinematics';
import { flatRod } from './flat-rod';
import { point, type Vec3 } from './modular/assembly';
import { tube } from './platform-primitives';
import { g3Pin } from './g3-motion';

const steel = G3.gearSteel;
function pin(p: Vec3, s: number) {
  return tube(
    point(p.x, s * 1.16, p.z),
    point(p.x, s * 1.32, p.z),
    0.036,
    steel,
  );
}
function eccentric(s: number, rotation: number, d: number) {
  const a = t11Phase(s, rotation) + d * 1.86,
    y = s * (1.25 + d * 0.035);
  const e = point(
    G3.axles[1] + 0.089 * Math.cos(a),
    y,
    G3.radius + 0.089 * Math.sin(a),
  );
  const z = 0.85 + d * 0.164;
  const end = point(e.x + Math.sqrt(1.54 ** 2 - (z - e.z) ** 2), y, z);
  const crank = g3Pin(G3.axles[1], s, rotation);
  return {
    end,
    shapes: [
      flatRod({ ...crank, y }, e, 0.031, G3.red),
      pin(e, s),
      flatRod(e, end, 0.023, steel),
      pin(end, s),
    ],
  };
}
export function allanGear(rotation: number) {
  return [-1, 1].map((s) => {
    const a = eccentric(s, rotation, 1),
      b = eccentric(s, rotation, -1);
    const y = s * 1.25,
      slide = point(0.84 * a.end.x + 0.16 * b.end.x, y, 0.962);
    const crank = g3Pin(G3.axles[1], s, rotation);
    return g3Part('allan:' + s, [
      ...a.shapes,
      ...b.shapes,
      pin(crank, s),
      flatRod({ ...a.end, y }, { ...b.end, y }, 0.039, steel),
      pin(slide, s),
      flatRod(slide, point(G3.cylinderRear + 0.06, y, slide.z), 0.022, steel),
    ]);
  });
}
