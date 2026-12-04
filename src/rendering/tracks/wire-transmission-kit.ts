import { wireBundleGuideParts } from '../wire-bundle-parts';
import {
  tensionedRoute,
  tensionerAssembly,
  tensionerRuns,
} from './wire-tensioner-kit';
import { point } from '../modular/assembly';
import {
  WIRE_CORNER,
  WIRE_RADII,
  WIRE_HEIGHTS,
  wireTransmissionRuns,
} from './wire-transmission-model';
import {
  wireGuideParts,
  wireCornerParts,
  wireCornerCover,
} from './wire-transmission-parts';

export type WireKit =
  'route' | 'guide' | 'corner' | 'corner-open' | 'tensioner' | 'guide-bundle';

export function wireKit(kind: WireKit, progress: number) {
  if (kind === 'guide-bundle') return bundleGuideKit();
  if (kind === 'route') return tensionedRoute(progress);
  if (kind === 'tensioner')
    return { parts: tensionerAssembly(progress), runs: tensionerRuns() };
  const runs = wireTransmissionRuns().map((run, i) => ({
    ...run,
    points:
      kind === 'guide'
        ? [-0.5, 0.5].map((x) => point(x, i ? 0.05 : -0.05, WIRE_HEIGHTS[i]))
        : [
            point(-0.5, -WIRE_RADII[i], run.height),
            ...run.points
              .slice(1, -1)
              .map((p) => point(p.x - WIRE_CORNER.x, p.y - WIRE_CORNER.y, p.z)),
            point(WIRE_RADII[i], 0.5, run.height),
          ],
  }));
  return {
    parts:
      kind === 'guide'
        ? wireGuideParts(progress)
        : [
            ...wireCornerParts(progress),
            ...(kind === 'corner' ? [wireCornerCover()] : []),
          ],
    runs,
  };
}

function bundleGuideKit() {
  return {
    parts: wireBundleGuideParts(8).map((p) => ({
      ...p,
      origin: point(p.origin.x, p.origin.y, p.origin.z - 0.08),
    })),
    runs: Array.from({ length: 8 }, (_, slot) =>
      [0, 1].map((j) => ({
        id: `bundle:${slot}:${j}`,
        radius: 0,
        height: 0.08 + j * 0.06,
        points: [-0.5, 0.5].map((x) =>
          point(x, (slot - 3.5) * 0.05, 0.08 + j * 0.06),
        ),
      })),
    ).flat(),
  };
}
