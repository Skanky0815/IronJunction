import { box } from './platform-primitives';
import type { Box } from './modular/assembly';
import { PW } from './pw-spec';

const PITCH = 0.145;
const JOINT = 0.003;
const RECESS = 0x55382b;
function rows(bottom: number, top: number) {
  const first = Math.floor((bottom - PW.floor) / PITCH);
  return Array.from(
    { length: Math.ceil((top - PW.floor) / PITCH) - first },
    (_, i) => {
      const z = PW.floor + (first + i) * PITCH;
      return { z: Math.max(bottom, z), end: Math.min(top, z + PITCH - JOINT) };
    },
  ).filter((r) => r.end > r.z);
}
function woodenBoard(board: Box): Box {
  return {
    ...board,
    faceStyles: { zMax: { color: RECESS }, zMin: { color: RECESS } },
  };
}
export function pwSidePlanks(
  x: number,
  end: number,
  side: number,
  bottom: number,
  top: number,
) {
  if (top <= bottom) return [];
  return [
    sidePanel(x, end, side, bottom, top, true),
    ...rows(bottom, top).map((r) => sidePanel(x, end, side, r.z, r.end)),
  ];
}
function sidePanel(
  x: number,
  end: number,
  side: number,
  bottom: number,
  top: number,
  backing = false,
) {
  const thickness = backing ? 0.056 : 0.09;
  return woodenBoard(
    box(
      x,
      side * PW.halfWidth - thickness / 2,
      bottom,
      end - x,
      thickness,
      top - bottom,
      backing ? RECESS : PW.paint,
      'coachPaint',
    ),
  );
}

export function pwEndPlanks(end: number, top: number) {
  return [
    box(
      end * PW.end - 0.025,
      -PW.halfWidth,
      PW.floor,
      0.05,
      PW.halfWidth * 2,
      top - PW.floor,
      RECESS,
      'coachPaint',
    ),
    ...rows(PW.floor, top).map((r) =>
      woodenBoard(
        box(
          end * PW.end - 0.04,
          -PW.halfWidth,
          r.z,
          0.08,
          PW.halfWidth * 2,
          r.end - r.z,
          PW.paint,
          'coachPaint',
        ),
      ),
    ),
  ];
}
