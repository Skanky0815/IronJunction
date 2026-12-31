import { point } from './modular/assembly';
import { pfwHorseHead, horseBody } from './pfw-horse';
import {
  PFW_OUT,
  pfwAttendantDoor,
  pfwAttendantSurround,
  pfwFlap,
  pfwLeaf,
  pfwSideRail,
} from './pfw-door-leaves';
import {
  PFW as G,
  PFW_ATTENDANT as A,
  PFW_DOOR_TOP,
  PFW_FLAP,
  PFW_STALLS,
  pfwOpen,
  pfwOpening,
  pfwPart as part,
  type PfwMotion,
} from './pfw-spec';

const SWING = Math.PI * 0.94;
type Stall = (typeof PFW_STALLS)[number];

export function pfwDoors(motion: PfwMotion) {
  const hatch = Math.max(0, Math.min(1, motion.hatch));
  return [-1, 1].flatMap((side) => {
    const open = pfwOpen(motion, side);
    return [
      part('attendant-surround:' + side, pfwAttendantSurround(side)),
      part('side-rail:' + side, pfwSideRail(side, PFW_STALLS)),
      ...PFW_STALLS.flatMap((stall, i) =>
        stallDoor(stall, i, side, open, hatch),
      ),
      part(
        'attendant-door:' + side,
        pfwAttendantDoor(side),
        point(A.from, side * PFW_OUT, G.floor),
        side * open * Math.PI * 0.6,
      ),
    ];
  });
}
function wing(
  stall: Stall,
  index: number,
  side: number,
  inner: boolean,
  amount: number,
) {
  const mid = (stall.from + stall.to) / 2,
    hingeLeft = stall.open < 0 === inner,
    dir = hingeLeft ? 1 : -1;
  return part(
    `wing:${index}:${side}:${dir}`,
    pfwLeaf(hingeLeft ? mid - stall.from : stall.to - mid, side, dir, inner),
    point(hingeLeft ? stall.from : stall.to, side * PFW_OUT, PFW_FLAP),
    side * dir * amount * SWING,
  );
}
function stallDoor(
  stall: Stall,
  index: number,
  side: number,
  open: number,
  hatch: number,
) {
  return [
    part(
      `flap:${index}:${side}`,
      pfwFlap(stall.from, stall.to, side, open * Math.PI * 0.53),
    ),
    wing(stall, index, side, true, hatch),
    wing(stall, index, side, false, open),
    ...(hatch > 0.4 ? horse(stall, index, side, hatch) : []),
  ];
}
function horse(stall: Stall, index: number, side: number, hatch: number) {
  const hole = pfwOpening(stall);
  const x = (hole.from + hole.to) / 2,
    dir = index ? -1 : 1;
  const seed = index * 2 + (side > 0 ? 0 : 1);
  return [
    part(
      `trunk:${index}:${side}`,
      horseBody(seed),
      point(x + 0.63 * dir, 0.65 * side, G.floor),
      dir === 1 ? Math.PI : 0,
    ),
    horseHead(x, index, side, hatch, seed),
  ];
}
function horseHead(
  x: number,
  index: number,
  side: number,
  hatch: number,
  seed: number,
) {
  return part(
    `horse:${index}:${side}`,
    pfwHorseHead(seed),
    point(x, side * (1.3 - (1 - hatch) * 1.2), PFW_DOOR_TOP - 0.85),
    side * (Math.PI / 2 + (index ? -0.8 : 0.8)),
  );
}
