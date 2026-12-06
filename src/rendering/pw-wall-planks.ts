import { point, type Part } from './modular/assembly';
import { box, surface } from './platform-primitives';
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
  const panels = [
    { z: PW.floor, end: top, backing: true },
    ...rows(PW.floor, top).map((r) => ({ ...r, backing: false })),
  ];
  return [
    ...panels.flatMap((panel) => endPanels(end, panel)),
    ...(end < 0 ? portholeSurround() : []),
  ];
}

function endPanels(
  end: number,
  panel: { z: number; end: number; backing: boolean },
): Part['shapes'] {
  const make = endBoardFactory(end, panel.backing);
  if (end > 0 || panel.end <= 3.37)
    return [
      make(-PW.halfWidth, PW.halfWidth * 2, panel.z, panel.end - panel.z),
    ];
  const bottom = Math.max(panel.z, 3.37),
    out: Part['shapes'] = [];
  if (panel.z < bottom)
    out.push(make(-PW.halfWidth, PW.halfWidth * 2, panel.z, bottom - panel.z));
  out.push(
    make(-PW.halfWidth, PW.halfWidth - 1.07, bottom, panel.end - bottom),
    make(-0.53, PW.halfWidth + 0.53, bottom, panel.end - bottom),
  );
  return out;
}

function portholeSurround() {
  const p = (angle: number, outer: boolean) => {
    const r = outer
      ? 0.27 / Math.max(Math.abs(Math.cos(angle)), Math.abs(Math.sin(angle)))
      : 0.22;
    return point(
      -PW.end - 0.041,
      -0.8 +
        Math.cos(angle) *
          r *
          (outer ? 1 : PW.halfWidth / (PW.halfWidth - PW.endInset)),
      3.64 + Math.sin(angle) * r,
    );
  };
  return Array.from({ length: 16 }, (_, i) => {
    const a = (i * Math.PI) / 8,
      b = ((i + 1) * Math.PI) / 8;
    return surface(
      [p(a, false), p(a, true), p(b, true), p(b, false)],
      PW.paint,
      'coachPaint',
    );
  });
}

function endBoardFactory(end: number, backing: boolean) {
  const x = end * PW.end - (backing ? 0.025 : 0.04),
    thickness = backing ? 0.05 : 0.08;
  return (y: number, width: number, z: number, h: number) =>
    woodenBoard(
      box(
        x,
        y,
        z,
        thickness,
        width,
        h,
        backing ? RECESS : PW.paint,
        'coachPaint',
      ),
    );
}
