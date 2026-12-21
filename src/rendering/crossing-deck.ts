import type { PavedSite } from './paved-crossing';
import { TRACK_GAUGE } from '../simulation/trackwork';
import { point, type Part } from './modular/assembly';
import { box, surface } from './platform-primitives';
import {
  CROSSING_HALF_SPAN as span,
  CROSSING_SURFACE_LEVEL as deck,
} from './road-crossing-ramps';

const top = 0.055;
function ramp(end: number, width: number, spacing: number) {
  const y = end < 0 ? -spacing - span : span;
  const strip = (x: number, b: number, h: number) =>
    surface(
      [
        point(x, y, deck),
        point(b, y, h),
        point(b, end, Math.min(h, top)),
        point(x, end, top),
      ],
      0x998e7c,
      'paving',
    );
  return [
    strip(-width, width, deck),
    strip(-width, -width - 1.1, 0.015),
    strip(width, width + 1.1, 0.015),
  ];
}

function planks(offset: number, width: number) {
  const rail = TRACK_GAUGE / 2;
  return [
    [-span, -rail - 0.095],
    [-rail + 0.095, rail - 0.095],
    [rail + 0.095, span],
  ].flatMap(([a, b]) => {
    const count = Math.ceil((b - a) / 0.24);
    const step = (b - a) / count;
    return Array.from({ length: count }, (_, i) =>
      box(
        -width,
        offset + a + i * step,
        deck - 0.1,
        width * 2,
        step - 0.009,
        0.1,
        i % 2 ? 0x75614e : 0x695846,
        'platformWeatheredWood',
      ),
    );
  });
}

export function pavedDeck({ width: full, spacing, paving }: PavedSite): Part {
  const width = full / 2;
  const middle =
    spacing > 2 * span
      ? [
          box(
            -width,
            span - spacing,
            deck - 0.1,
            2 * width,
            spacing - 2 * span,
            0.1,
            0x77614e,
            'platformWeatheredWood',
          ),
        ]
      : [];
  return {
    id: 'paved-deck',
    origin: point(),
    shapes: [
      ...ramp(-spacing - paving.before, width, spacing),
      ...(spacing ? planks(-spacing, width) : []),
      ...middle,
      ...planks(0, width),
      ...ramp(paving.after, width, spacing),
    ],
  };
}
