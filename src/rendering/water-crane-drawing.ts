import type { Graphics } from 'pixi.js';
import {
  assemblyAnchor,
  placeAssembly,
  point,
  project,
} from './modular/assembly';
import type { PlacedPart } from './modular/assembly';
import { assemblyFaces, litColor } from './modular/mesh';
import {
  CRANE_REACH,
  WATER_CRANE,
  LAMP_WHITE,
  LAMP_RED,
} from './water-crane-model';
import { craneLanternAspect } from './water-crane-state';
import type { CraneFrame } from './water-crane-state';

export function craneParts(frame: CraneFrame) {
  const parts = placeAssembly(WATER_CRANE, { swing: frame.angle });
  const lamp = parts.find((p) => p.id === 'lantern')!;
  const color =
    craneLanternAspect(frame.angle, frame.trackAngle) === 'white'
      ? LAMP_WHITE
      : LAMP_RED;
  lamp.shapes = lamp.shapes.map((s) =>
    s.color === LAMP_WHITE ? { ...s, color } : s,
  );
  const hose = parts.find((p) => p.id === 'hose')!;
  if (!frame.target) return parts;
  fitHose(hose, frame);
  return parts;
}

function fitHose(hose: PlacedPart, frame: CraneFrame) {
  if (!frame.target) return;
  const x =
    (Math.hypot(frame.target.x, frame.target.y) - CRANE_REACH) *
    frame.engagement;
  const y = 0;
  const z =
    (frame.target.z + 0.12 - hose.position.z) * frame.engagement -
    0.7 * (1 - frame.engagement);
  hose.shapes = [
    {
      kind: 'tube',
      from: point(),
      to: point(x, y, z + 0.12),
      radius: 0.115,
      color: 0x44483e,
    },
    {
      kind: 'tube',
      from: point(x, y, z + 0.12),
      to: point(x, y, z),
      radius: 0.13,
      color: 0x73847a,
    },
  ];
  hose.anchors = { water: point(x, y, z) };
}

export function paintCraneParts(
  g: Graphics,
  parts: PlacedPart[],
  detailed = true,
) {
  g.clear();
  const geometry = detailed
    ? parts
    : parts
        .filter((p) => p.id !== 'valve')
        .map((p) => ({
          ...p,
          shapes: p.shapes.filter((s) => s.kind === 'box' || s.radius >= 0.05),
        }));
  for (const face of assemblyFaces(geometry)) {
    const flat = face.points.flatMap((p) => {
      const q = project(p);
      return [q.x, q.y];
    });
    g.poly(flat).fill(litColor(face.color, face.light));
  }
}

export function paintCraneWater(
  g: Graphics,
  parts: PlacedPart[],
  frame: CraneFrame,
) {
  g.clear();
  const outlet = assemblyAnchor(parts, 'hose', 'water');
  if (!frame.water || !outlet || !frame.target) return;
  const a = project(outlet),
    b = project(frame.target);
  g.moveTo(a.x, a.y)
    .lineTo(b.x, b.y)
    .stroke({ color: 0xb8dde0, width: 0.075, alpha: 0.85 });
  g.moveTo(a.x + 0.02, a.y)
    .lineTo(b.x + 0.02, b.y)
    .stroke({ color: 0xf0f6e8, width: 0.022, alpha: 0.8 });
}
