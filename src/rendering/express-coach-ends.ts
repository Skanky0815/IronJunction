import { endWallWithOpening, glazed, WAGON_GLASS } from './wagon-glass';
import type { Opening } from './wagon-glass';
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
    ...expressEndFittings(end),
  ]);
}
export function expressEndFittings(end: number, singleLadder = false) {
  return [
    expressPart(`gangway:${end}`, expressGangway(end)),
    expressPart(`end-details:${end}`, details(end, singleLadder)),
    expressPart(`gangway-roof-step:${end}`, gangwayRoofStep(end)),
  ];
}
function details(end: number, singleLadder: boolean) {
  return [-1, 1].flatMap((side) => [
    ...(singleLadder && side === end ? [] : expressEndLadders(end, side)),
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
  const opening = { from: -0.32, to: 0.32, bottom: 2.12, top: 3.06 };
  return expressPart(`end-wall:${end}`, [
    ...endWallWithOpening(
      {
        at: end * E.bodyEnd - 0.045,
        depth: 0.09,
        from: -E.entranceHalfWidth,
        to: E.entranceHalfWidth,
        bottom: E.floor,
        top: expressEave(E.bodyEnd),
        color: expressColor(variant, end * E.bodyEnd),
        material: 'coachPaint',
      },
      opening,
    ),
    ...gangwayDoor(end, opening),
    endGlass(end),
  ]);
}

function endGlass(end: number) {
  return glazed(
    box(
      end * (E.bodyEnd + 0.085) - 0.015,
      -0.32,
      2.12,
      0.03,
      0.64,
      0.94,
      WAGON_GLASS,
    ),
  );
}

function gangwayDoor(end: number, opening: Opening) {
  return endWallWithOpening(
    {
      at: end * (E.bodyEnd + 0.06) - 0.02,
      depth: 0.04,
      from: -0.47,
      to: 0.47,
      bottom: 1.32,
      top: 3.26,
      color: E.black,
    },
    opening,
  );
}
