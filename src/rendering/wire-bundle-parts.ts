import { WIRE_RULES } from './wire-rules';
import type { WireBundle } from './wire-bundles';
import type { WireRun } from './wire-route-model';
import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { wireChannelModel } from './tracks/wire-channel-model';
import { verticalPulley } from './tracks/wire-transmission-parts';
import { component } from './wire-route-parts';

export function wireBundleParts(bundle: WireBundle, id: number) {
  if (bundle.kind !== 'open') return channelParts(bundle, id);
  return Array.from(
    {
      length: Math.max(
        0,
        Math.ceil((bundle.length - 4) / WIRE_RULES.guideSpacing),
      ),
    },
    (_, i) => {
      const d = 3 + i * WIRE_RULES.guideSpacing;
      return component(
        wireBundleGuideParts(bundle.members.length),
        point(
          bundle.a.x + Math.cos(bundle.yaw) * d,
          bundle.a.y + Math.sin(bundle.yaw) * d,
        ),
        bundle.yaw,
        `bundle:${id}:guide:${i}`,
      );
    },
  ).flat();
}

export function wireBundleGuideParts(count: number): Part[] {
  const width = 0.22 + (count - 1) * WIRE_RULES.bundlePitch;
  return [
    {
      id: 'guide-frame',
      origin: point(),
      shapes: guideFrame(width),
    },
    ...Array.from({ length: count }, (_, i) =>
      [0, 1].map((j): Part => ({
        id: `guide-wheel:${i}:${j}`,
        origin: point(
          j ? 0.07 : -0.07,
          (i - (count - 1) / 2) * WIRE_RULES.bundlePitch,
          0.105 + j * 0.06,
        ),
        shapes: verticalPulley(0),
      })),
    ).flat(),
  ];
}

export function bundleStrands(bundle: WireBundle, run: WireRun, slot: number) {
  const offset =
    (slot - (bundle.members.length - 1) / 2) * WIRE_RULES.bundlePitch;
  const end = run.points.at(-1)!;
  return [0, 1].map((strand) =>
    [bundle.a, bundle.b].map((p) =>
      Math.hypot(p.x - end.x, p.y - end.y) < 1e-5
        ? run.ports[strand]
        : point(
            p.x - Math.sin(bundle.yaw) * offset,
            p.y + Math.cos(bundle.yaw) * offset,
            0.16 + strand * 0.06,
          ),
    ),
  );
}

function channelParts(bundle: WireBundle, id: number) {
  if (bundle.kind === 'open') return [];
  const parts = wireChannelModel(bundle.kind, bundle.length).parts.map((p) => ({
    ...p,
    shapes: p.shapes.map((shape) =>
      channelShape(
        shape,
        (bundle.kind === 'duct' ? 0.26 : bundle.width) / 0.38,
      ),
    ),
  }));
  return component(
    parts,
    point((bundle.a.x + bundle.b.x) / 2, (bundle.a.y + bundle.b.y) / 2),
    bundle.yaw,
    `bundle:${id}`,
  );
}

function guideFrame(width: number): Part['shapes'] {
  return [
    box(-0.15, -width / 2, -0.02, 0.3, width, 0.05, 0x666d5e),
    ...[-1, 1].map((s) =>
      box(-0.11, (s * width) / 2 - 0.015, 0.03, 0.22, 0.03, 0.17, 0x66715f),
    ),
    ...[0, 1].map((j) =>
      tube(
        point(j ? 0.07 : -0.07, -width / 2, 0.105 + j * 0.06),
        point(j ? 0.07 : -0.07, width / 2, 0.105 + j * 0.06),
        0.009,
        0xa5a68d,
      ),
    ),
  ];
}

function channelShape(
  shape: Part['shapes'][number],
  scale: number,
): Part['shapes'][number] {
  if (shape.kind === 'box')
    return {
      ...shape,
      from: { ...shape.from, y: shape.from.y * scale },
      size: { ...shape.size, y: shape.size.y * scale },
    };
  if (shape.kind === 'tube')
    return {
      ...shape,
      from: { ...shape.from, y: shape.from.y * scale },
      to: { ...shape.to, y: shape.to.y * scale },
    };
  return shape;
}
