import { point } from '../modular/assembly';
import type { Part } from '../modular/assembly';
import { box, tube } from '../platform-primitives';

export type WireChannelKind = 'channel' | 'duct';

export function wireChannelModel(
  kind: WireChannelKind,
  length = 4,
  mouths: [boolean, boolean] = [true, true],
) {
  const top = kind === 'duct' ? 0.035 : 0.105;
  const bottom = top - 0.19;
  const parts: Part[] = [
    {
      id: 'channel-trough',
      origin: point(),
      shapes: trough(length, bottom, top, mouths),
    },
    ...lids(length, top),
  ];
  return {
    kind,
    length,
    top,
    bottom,
    parts,
    anchors: {
      inlet: point(-length / 2, 0, bottom + 0.075),
      outlet: point(length / 2, 0, bottom + 0.075),
    },
  };
}

function lids(length: number, top: number): Part[] {
  const sections = Math.ceil(length / 0.8),
    step = length / sections;
  return Array.from({ length: sections }, (_, i): Part => ({
    id: `channel-lid:${i}`,
    origin: point(-length / 2 + i * step),
    shapes: lid(step, top),
  }));
}

function trough(
  length: number,
  bottom: number,
  top: number,
  mouths: [boolean, boolean],
): Part['shapes'] {
  return [
    box(-length / 2, -0.17, bottom, length, 0.34, 0.025, 0x363e39),
    ...[-1, 1].map((s) =>
      box(
        -length / 2,
        s * 0.17 - 0.018,
        bottom,
        length,
        0.036,
        top - bottom,
        0x59645b,
      ),
    ),
    ...[-1, 1]
      .filter((_, i) => mouths[i])
      .flatMap((side) => mouth((side * length) / 2, bottom)),
  ];
}

function mouth(x: number, bottom: number): Part['shapes'] {
  return [
    box(x - 0.022, -0.205, bottom - 0.015, 0.044, 0.41, 0.035, 0x737b6d),
    box(x - 0.004, -0.125, bottom + 0.027, 0.008, 0.25, 0.105, 0x202c25),
  ];
}

function lid(length: number, top: number): Part['shapes'] {
  return [
    box(0.008, -0.19, top, length - 0.016, 0.38, 0.022, 0x6d7769),
    box(0.012, -0.17, top + 0.022, length - 0.024, 0.34, 0.006, 0x808879),
    ...[-1, 1].map((s) =>
      tube(
        point(0.065, s * 0.15, top + 0.027),
        point(0.065, s * 0.15, top + 0.034),
        0.012,
        0xa2a28b,
      ),
    ),
  ];
}
