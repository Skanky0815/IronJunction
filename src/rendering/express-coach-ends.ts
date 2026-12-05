import { expressGangway } from './express-coach-gangway';
import {
  expressEndLadders,
  gangwayRoofStep,
} from './express-coach-end-ladders';
import { box } from './platform-primitives';
import { expressEave } from './express-coach-roof-profile';
import { EXPRESS as E, expressPart, expressColor } from './express-coach-spec';
import type { ExpressVariant } from './express-coach-spec';
export function expressEnds(variant: ExpressVariant) {
  return [-1, 1].flatMap((end) => [
    endWall(variant, end),
    expressPart(`gangway:${end}`, expressGangway(end)),
    expressPart(`end-details:${end}`, details(end)),
    expressPart(`gangway-roof-step:${end}`, gangwayRoofStep(end)),
  ]);
}
function details(end: number) {
  return [-1, 1].flatMap((side) => [
    ...expressEndLadders(end, side),
    box(
      end * 9.25 - 0.04,
      side * (E.entranceHalfWidth - 0.06) - 0.04,
      3.18,
      0.08,
      0.08,
      0.09,
      E.black,
    ),
  ]);
}

function endWall(variant: ExpressVariant, end: number) {
  return expressPart(`end-wall:${end}`, [
    box(
      end * E.bodyEnd - 0.045,
      -E.entranceHalfWidth,
      E.floor,
      0.09,
      E.entranceHalfWidth * 2,
      expressEave(E.bodyEnd) - E.floor,
      expressColor(variant, end * E.bodyEnd),
      'coachPaint',
    ),
    box(
      end * (E.bodyEnd + 0.06) - 0.02,
      -0.47,
      1.32,
      0.04,
      0.94,
      1.94,
      E.black,
    ),
    endGlass(end),
  ]);
}

function endGlass(end: number) {
  return box(
    end * (E.bodyEnd + 0.085) - 0.015,
    -0.32,
    2.12,
    0.03,
    0.64,
    0.94,
    0x829694,
  );
}
