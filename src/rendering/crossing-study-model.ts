import {
  CROSSING_BARRIER_DISTANCE,
  CROSSING_WARNING_DISTANCE,
  CROSSING_WINCH_YAW,
  crossingKeeperPosition,
  crossingWinchPosition,
} from './crossing-layout';
import { point, placeAssembly, transform } from './modular/assembly';
import type { Part, PlacedPart } from './modular/assembly';
import { box } from './platform-primitives';
import {
  crossingBarrierParts,
  crossingWinchParts,
} from './crossing-barrier-model';
import { crossingWireRoute } from './crossing-wire-route';
import { crossingAttendantParts } from './crossing-attendant';
import type { CrossingAttendant } from './crossing-attendant';
import { crossingRampParts } from './road-crossing-ramps';
import { crossingWarningParts } from './crossing-warning-model';
import { crossingKeeperParts } from './crossing-keeper-model';

function located(
  parts: Part[],
  prefix: string,
  x: number,
  y: number,
  yaw = 0,
): Part[] {
  return [
    { id: prefix, origin: point(x, y), yaw, shapes: [] },
    ...parts.map((p) => ({
      ...p,
      id: `${prefix}:${p.id}`,
      parent: p.parent ? `${prefix}:${p.parent}` : prefix,
    })),
  ];
}

export function crossingStudyParts(
  variant: string,
  open: number,
  attendant?: CrossingAttendant,
  width = 5,
): Part[] {
  if (variant === 'barrier') return crossingBarrierParts(open);
  if (variant === 'ramps') return crossingRampParts(width);
  if (variant === 'warning') return crossingWarningParts();
  if (variant === 'keeper') return crossingKeeperParts();
  if (variant === 'winch') return winchGroup(attendant);
  const keeper = crossingKeeperPosition(width);
  return [
    ...barrierPair(open, width),
    ...located(
      crossingKeeperParts(),
      'keeper',
      keeper.x,
      keeper.y,
      -Math.PI / 2,
    ),
    ...placedWinch(attendant, width),
    ...crossingGround(),
    ...crossingWarnings(width),
    ...crossingWireRoute(width),
  ];
}

function planks(): Part['shapes'] {
  return [-1.12, -0.57, -0.28, 0.01, 0.3, 0.92].map((y) =>
    box(-2.5, y, 0.13, 5, 0.25, 0.08, 0x8b8170, 'platformWeatheredWood'),
  );
}

export function placedCrossingParts(
  variant: string,
  open: number,
  angle: number,
  attendant?: CrossingAttendant,
  width = 5,
) {
  return placeCrossing(
    crossingStudyParts(variant, open, attendant, width),
    angle,
  );
}

export function placedCrossingMovingParts(
  open: number,
  angle: number,
  attendant: CrossingAttendant,
  width: number,
) {
  const parts = [...barrierPair(open, width), ...placedWinch(attendant, width)];
  return placeCrossing(parts, angle).filter(crossingMovingPart);
}

export function placedCrossingAttendant(
  attendant: CrossingAttendant,
  angle: number,
  width: number,
) {
  const p = crossingWinchPosition(width);
  const parts = located(
    crossingAttendantParts(attendant),
    'winch',
    p.x,
    p.y,
    CROSSING_WINCH_YAW,
  );
  return placeCrossing(parts, angle).filter(crossingMovingPart);
}

function placeCrossing(parts: Part[], angle: number) {
  return placeAssembly({ id: 'crossing', parts }, {}).map((p) => ({
    ...p,
    position: transform(p.position, point(), angle),
    angle: p.angle + angle,
  }));
}

function crossingGround(): Part[] {
  return [
    {
      id: 'crossing:road',
      origin: point(),
      shapes: [-11, 1.35].map((y) =>
        box(-2.5, y, -0.035, 5, 9.65, 0.03, 0xa79d85, 'platformGravel'),
      ),
    },
    { id: 'crossing:planks', origin: point(), shapes: planks() },
  ];
}

function winchGroup(attendant?: CrossingAttendant): Part[] {
  return [
    ...crossingWinchParts(attendant?.crank ?? 0),
    ...(attendant ? crossingAttendantParts(attendant) : []),
  ];
}

function crossingWarnings(width: number): Part[] {
  return [
    ...located(
      crossingWarningParts(),
      'warning:south',
      width / 2 + 0.9,
      CROSSING_WARNING_DISTANCE,
    ),
    ...located(
      crossingWarningParts(),
      'warning:north',
      -width / 2 - 0.9,
      -CROSSING_WARNING_DISTANCE,
      Math.PI,
    ),
  ];
}

function barrierPair(open: number, width: number): Part[] {
  return [
    ...located(
      crossingBarrierParts(open, width + 0.8),
      'west',
      -width / 2 - 0.4,
      -CROSSING_BARRIER_DISTANCE,
    ),
    ...located(
      crossingBarrierParts(open, width + 0.8),
      'east',
      width / 2 + 0.4,
      CROSSING_BARRIER_DISTANCE,
      Math.PI,
    ),
  ];
}

function placedWinch(attendant: CrossingAttendant | undefined, width: number) {
  const p = crossingWinchPosition(width);
  return located(winchGroup(attendant), 'winch', p.x, p.y, CROSSING_WINCH_YAW);
}

export const crossingMovingPart = (p: PlacedPart) =>
  p.id.endsWith('barrier:boom') ||
  p.id === 'winch:winch' ||
  p.id.startsWith('winch:attendant');
