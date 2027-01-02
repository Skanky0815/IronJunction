import { isCiwlStudy } from '../shared/ciwl-studies';
import { schwerinFinish } from './schwerin-model';
import { isDining } from '../shared/dining-coaches';
import { teakFinish } from './dining-coaches';
import { connectedBridge } from './local-gangway';
import {
  isAdditionalPrussian,
  isPrussianPlatform,
} from '../shared/prussian-three-axle';
import { prussianCoachParts } from './prussian-three-axle';
import { isBadExpress } from '../shared/bad-express';
import { badParts, badDoorShift } from './bad-express';
import { isThreeAxle } from '../shared/three-axle-coaches';
import { isSaxCoach } from '../shared/sax-express';
import { regionalCoach } from './regional-coach';
import { saxCoachParts } from './sax-express';
import { isBayCoach } from '../shared/bay-express';
import { bayCoachParts } from './bay-express';
import { expressLayoutParts } from './express-coach-layout';
import { expressGangway } from './express-coach-gangway';
import type { ExpressGangways } from './express-coach-gangway';
import { expressAnchors } from './express-coach-anchors';
import { expressIsDoor, expressDoorDrives } from './express-coach-motion';
import { point, placeAssembly, transform } from './modular/assembly';
import type { Part, PlacedPart } from './modular/assembly';
import { expressBody } from './express-coach-body';
import { expressFrame } from './express-coach-frame';
import { expressBogies } from './express-coach-bogies';
import { expressEnds } from './express-coach-ends';
import { expressRoof } from './express-coach-roof';
import type { ExpressVariant, ExpressModel } from './express-coach-spec';
const cache = new Map<ExpressModel, Part[]>();
export function expressCoachParts(variant: ExpressModel) {
  if (isBayCoach(variant)) return bayCoachParts(variant);
  const saved = cache.get(variant);
  if (saved) return saved;
  const parts =
    variant === 'mffed3i'
      ? schwerinFinish(prussianCoachParts('pr2653'))
      : isBadExpress(variant)
        ? badParts(variant)
        : isAdditionalPrussian(variant)
          ? prussianCoachParts(variant)
          : isThreeAxle(variant)
            ? regionalCoach(variant)
            : isSaxCoach(variant)
              ? saxCoachParts(variant)
              : standardParts(variant);
  cache.set(variant, parts);
  return parts;
}
export function placedExpressCoach(
  variant: ExpressModel,
  angle = 0,
  bogies = [0, 0],
  door = 0,
  doorSide = 1,
  gangways: ExpressGangways = {},
) {
  return placeAssembly(
    { id: 'express', parts: connectedParts(variant, gangways) },
    {
      ...expressDoorDrives(door, doorSide),
      'bogie:-1': bogies[0],
      'bogie:1': bogies[1],
    },
  ).map((p) => ({
    ...p,
    position: transform(movedDoor(p, door, doorSide), point(), angle),
    angle: p.angle + angle,
  }));
}

function connectedParts(variant: ExpressModel, connections: ExpressGangways) {
  if (!Object.keys(connections).length) return expressCoachParts(variant);
  return expressCoachParts(variant).map((p) => {
    if (!p.id.startsWith('express:gangway:')) return p;
    const end = Number(p.id.split(':')[2]);
    const link = connections[end];
    if (!link) return p;
    const shapes =
      variant === 'mffed3i' || isPrussianPlatform(variant)
        ? connectedBridge(p.origin.x, link)
        : expressGangway(end, link, variant);
    return { ...p, shapes };
  });
}

export function placedExpressDoors(
  variant: ExpressModel,
  angle: number,
  door: number,
  side: number,
) {
  const parts = expressCoachParts(variant).filter(
    (p) => p.id === 'express' || expressIsDoor(p),
  );
  return placeAssembly({ id: 'express', parts }, expressDoorDrives(door, side))
    .filter(expressIsDoor)
    .map((p) => ({
      ...p,
      position: transform(movedDoor(p, door, side), point(), angle),
      angle: p.angle + angle,
    }));
}
function standardParts(variant: ExpressVariant) {
  const parts = expressLayoutParts(variant, [
    {
      id: 'express',
      origin: point(),
      shapes: [],
      anchors: expressAnchors(variant),
    },
    ...expressFrame(
      true,
      false,
      true,
      variant === 'ab6u'
        ? 4.03
        : variant === 'wl6u' || variant === 'wr6u'
          ? 4.26
          : undefined,
    ),
    ...expressBogies(variant),
    ...expressBody(variant),
    ...expressEnds(variant),
    ...expressRoof(variant),
  ]);
  return isDining(variant) || isCiwlStudy(variant) ? teakFinish(parts) : parts;
}

function movedDoor(p: PlacedPart, open: number, side: number) {
  if (!p.id.startsWith('express:cargo:')) return p.position;
  const [, , wall, end, family] = p.id.split(':');
  const shift =
    family === 'ciwl'
      ? side === 0 || side === Number(wall)
        ? Number(end) * 1.14 * Math.min(1, Math.max(0, open))
        : 0
      : badDoorShift(Number(wall), Number(end), open, side);
  return {
    ...p.position,
    x: p.position.x + shift,
  };
}
