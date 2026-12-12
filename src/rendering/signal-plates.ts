import type { Signal } from '../shared/types';
import { signalDesignation } from '../shared/signal-labels';
import { layoutText } from './lettering/glyph-layout';
import { wallSpec, type LegendText } from './lettering/letter-quads';
import type { Part, Vec3 } from './modular/assembly';
import { point } from './modular/assembly';
import { box, surface } from './platform-primitives';

export const plateLegend = (id: string, fill: number): LegendText => ({
  text: id,
  size: 24,
  fill,
  anchor: [0.5, 0.5],
});

export function mastDesignation(signal: Signal) {
  if (!signal.name.trim() || !signal.id.trim() || signal.kind === 'ground')
    return '';
  if (signal.kind === 'distant' && !signal.distantFor?.trim()) return '';
  return signalDesignation(signal);
}

export function mastPlate(text: string, distant: boolean, yaw = 0) {
  const z = distant ? 1.76 : 1.5,
    back = distant ? 0.06 : 0.107,
    front = back + 0.045,
    width = layoutText(text).width,
    half = Math.max(0.26, Math.min(0.58, width * 0.15 + 0.08)),
    anchor = point(0, front + 0.002, z);
  const kx = Math.min(0.3, (half * 2 - 0.14) / Math.max(width, 1)) / 24;
  return {
    parts: text ? [plateBody(anchor, half, back)] : [],
    legend: plateLegend(text, 0x20231f),
    spec: wallSpec(anchor, yaw, 1, kx, 0.35 / 24),
  };
}

function plateBody(anchor: Vec3, half: number, back: number): Part {
  const edge = half - 0.022,
    z = anchor.z;
  return {
    id: 'number-plate',
    origin: point(),
    anchors: { inscription: anchor },
    shapes: [
      box(-half, back, z - 0.21, half * 2, 0.045, 0.42, 0x343931),
      surface(
        [
          point(-edge, anchor.y, z - 0.188),
          point(edge, anchor.y, z - 0.188),
          point(edge, anchor.y, z + 0.188),
          point(-edge, anchor.y, z + 0.188),
        ],
        0xf6f1df,
      ),
    ],
  };
}
