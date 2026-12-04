import { point, transform } from '../modular/assembly';
import type { Part } from '../modular/assembly';
import type { WireRun } from './wire-transmission-model';
import { wireTransmissionRuns, WIRE_RADII } from './wire-transmission-model';
import {
  wireTransmissionParts,
  wireGuideAt,
  wireCornerParts,
  wireCornerCover,
} from './wire-transmission-parts';
import { tensionerParts } from './wire-tensioner-parts';
import {
  TENSIONER_POSITIONS,
  TENSIONER_YAW,
  tensionerWirePath,
} from './wire-tensioner-model';

export function tensionerAssembly(
  progress: number,
  origin = point(0, 0, -0.08),
  strand = 0,
  yaw = 0,
): Part[] {
  const id = `wire-tensioner:${strand}`;
  return [
    { id, origin, yaw, shapes: [] },
    ...tensionerParts(progress, strand).map((part) => ({
      ...part,
      id: `${id}:${part.id}`,
      parent: id,
    })),
  ];
}

export function tensionerRuns(
  origin = point(0, 0, -0.08),
  strand = 0,
  yaw = 0,
): WireRun[] {
  return [
    {
      id: `tensioner-wire:${strand}`,
      radius: 0.15,
      height: 0.08 + strand * 0.06,
      points: tensionerWirePath(strand).map((p) => transform(p, origin, yaw)),
    },
  ];
}

export function tensionedWireRuns(): WireRun[] {
  return wireTransmissionRuns().map((run, i) => ({
    ...run,
    points: [
      ...run.points.slice(0, -1),
      ...secondCornerPath(i, run.height),
      ...tensionerRuns(TENSIONER_POSITIONS[i], i, TENSIONER_YAW)[0].points,
      point(-6.3, 1.8 + WIRE_RADII[i], run.height),
    ],
  }));
}

export function tensionedRoute(progress: number) {
  const existing = wireTransmissionParts(progress)
    .filter((p) => !/^wire-guide:[123](?:$|:)/.test(p.id))
    .map((p) =>
      p.id === 'wire-continuation-cover'
        ? { ...p, origin: point(-5.7, 2.1), yaw: Math.PI / 2 }
        : p,
    );
  return {
    parts: [
      ...existing,
      ...secondCornerParts(progress),
      ...wireGuideAt(4, point(-5, 2.1), Math.PI, progress),
      ...TENSIONER_POSITIONS.flatMap((origin, i) =>
        tensionerAssembly(progress, origin, i, TENSIONER_YAW),
      ),
    ],
    runs: tensionedWireRuns(),
  };
}

function secondCornerPath(index: number, height: number) {
  return Array.from({ length: 25 }, (_, i) => {
    const angle = (i * Math.PI) / 48;
    return point(
      2 + Math.cos(angle) * WIRE_RADII[index],
      1.8 + Math.sin(angle) * WIRE_RADII[index],
      height,
    );
  });
}

function secondCornerParts(progress: number): Part[] {
  return [
    ...wireCornerParts(progress, point(2, 1.8)),
    wireCornerCover(point(2, 1.8)),
  ].map((part) => ({
    ...part,
    id: `outgoing:${part.id}`,
    parent: part.parent ? `outgoing:${part.parent}` : undefined,
  }));
}
