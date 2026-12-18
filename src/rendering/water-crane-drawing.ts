import type { Vec3 } from './modular/assembly';
import { paintAssemblyParts } from './modular/drawing';
import { gpuActive } from './gpu/gpu-routing';
import { streamPart } from './stream-parts';
import type { ModelLayer } from './model-layer';
import {
  assemblyAnchor,
  placeAssembly,
  point,
  project,
} from './modular/assembly';
import type { PlacedPart } from './modular/assembly';
import {
  CRANE_REACH,
  WATER_CRANE,
  PLATFORM_CRANE,
  LAMP_WHITE,
  LAMP_RED,
} from './water-crane-model';
import { craneLanternAspect } from './water-crane-state';
import type { CraneFrame } from './water-crane-state';

export function craneParts(frame: CraneFrame) {
  const parts = placeAssembly(
    frame.reach && frame.reach !== CRANE_REACH ? PLATFORM_CRANE : WATER_CRANE,
    { swing: frame.angle },
  );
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
    (Math.hypot(frame.target.x, frame.target.y) -
      (frame.reach ?? CRANE_REACH)) *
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

export { paintAssemblyParts as paintCraneParts } from './modular/drawing';

export function paintCraneWater(
  g: ModelLayer,
  parts: PlacedPart[],
  frame: CraneFrame,
) {
  g.clear();
  const outlet = assemblyAnchor(parts, 'hose', 'water');
  if (gpuActive()) return paintGpuWater(g, outlet, frame);
  if (!frame.water || !outlet || !frame.target) return;
  const a = project(outlet),
    b = project(frame.target);
  g.ink
    .moveTo(a.x, a.y)
    .lineTo(b.x, b.y)
    .stroke({ color: 0xb8dde0, width: 0.075, alpha: 0.85 });
  g.ink
    .moveTo(a.x + 0.02, a.y)
    .lineTo(b.x + 0.02, b.y)
    .stroke({ color: 0xf0f6e8, width: 0.022, alpha: 0.8 });
}

function paintGpuWater(g: ModelLayer, outlet: Vec3 | null, frame: CraneFrame) {
  const parts =
    frame.water && outlet && frame.target
      ? [
          streamPart('water-stream', outlet, frame.target, [
            { radius: 0.0375, color: 0xb8dde0, alpha: 0.85 },
            { radius: 0.011, color: 0xf0f6e8, alpha: 0.8, dx: 0.02 },
          ]),
        ]
      : [];
  paintAssemblyParts(g, parts, true, {}, true);
}
