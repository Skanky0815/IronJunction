import { g9Part, g9Anchors } from './g9-model';
import { G9, type GoodsVariant } from '../shared/g9-geometry';
import { G80 } from '../shared/g80-geometry';
import { g81Fittings } from './goods-fittings';
import { earlyFittings } from './g80-details';
import { keepShortPart, shortPart, shortAnchors } from './g80-model';
import { shortTender, tenderSteps } from './g80-tender';
import { locoShuntingSteps } from './loco-shunting-steps';
import { G81_ENGINE_CENTER, G81_TENDER_CENTER } from '../shared/g81-geometry';
import { optimizeG81Parts } from './g81-render-detail';
import { g81Anchors } from './g81-anchors';
export { g81Anchors } from './g81-anchors';
import { G81_REST } from './g81-motion';
import type { G81Motion } from './g81-motion';
import type { Part } from './modular/assembly';
import { point, placeAssembly, transform } from './modular/assembly';
import { g81Frame } from './g81-frame';
import { g81Boiler } from './g81-boiler';
import { g81Cab } from './g81-cab';
import { g81Tender } from './g81-tender';
import { g81Details } from './g81-details';
import { g81MotionGear } from './g81-motion-gear';

export const G81_CAB_REAR = -2.45;
export type G81Variant =
  'model' | 'side' | 'front' | 'rear' | 'engine' | 'tender' | 'chassis';
function upperBody(motion: G81Motion, short: GoodsVariant) {
  return [
    ...g81Boiler(motion.sand, short ? G80.cabOffset : 0),
    ...g81Cab(
      short ? -1.93 : G81_CAB_REAR,
      false,
      !short,
      short ? -1.93 : -1.94,
    ),
    ...(short ? shortTender() : g81Tender()),
    ...g81Details(),
    ...(short ? earlyFittings() : g81Fittings()),
  ];
}
function chassis(motion: G81Motion, short: GoodsVariant) {
  return [
    ...g81Frame(
      motion.rotation,
      short === 'g9' ? G9.drivers : short ? G80.drivers : undefined,
      short === 'g9'
        ? G80.jointOffset + 2 * G9.shift
        : short
          ? G80.jointOffset
          : 0,
    ),
    ...(short ? [tenderSteps()] : []),
    ...locoShuntingSteps('Preußische G 8.1', 'g81', true),
    ...g81MotionGear(
      motion.rotation,
      short === 'g9' ? G9.drivers : short ? G80.drivers : undefined,
    ),
  ];
}
function modelAnchors(variant: G81Variant, short: GoodsVariant) {
  if (short === 'g9') return g9Anchors(variant);
  return short ? shortAnchors(variant) : g81Anchors(variant);
}
export function g81Parts(
  variant: G81Variant = 'model',
  motion: G81Motion = G81_REST,
  short: GoodsVariant = false,
) {
  const parts: Part[] = [
    {
      id: 'g81',
      origin: point(),
      shapes: [],
      anchors: modelAnchors(variant, short),
    },
    { id: 'g81:engine', parent: 'g81', origin: point(), shapes: [] },
    { id: 'g81:tender', parent: 'g81', origin: point(), shapes: [] },
    ...chassis(motion, short),
    ...(variant === 'chassis' ? [] : upperBody(motion, short)),
  ];
  return optimizeG81Parts(
    short
      ? parts.filter(keepShortPart).map(short === 'g9' ? g9Part : shortPart)
      : parts,
  ).filter((p) =>
    variant === 'engine'
      ? p.parent !== 'g81:tender'
      : variant === 'tender'
        ? p.parent !== 'g81:engine'
        : true,
  );
}
export function placedG81Parts(
  angle = 0,
  variant: G81Variant = 'model',
  short: GoodsVariant = false,
) {
  return placeG81(g81Parts(variant, G81_REST, short), angle, variant, short);
}
export function placeG81(
  parts: Part[],
  angle: number,
  variant: G81Variant,
  short: GoodsVariant,
) {
  return placeAssembly({ id: 'g81', parts }, {}).map((p) => ({
    ...p,
    position: transform(
      point(
        p.position.x + g81DisplayOffset(variant, short),
        p.position.y,
        p.position.z,
      ),
      point(),
      angle,
    ),
    angle: p.angle + angle,
  }));
}
export const g81DisplayOffset = (
  variant: G81Variant,
  short: GoodsVariant = false,
) =>
  short
    ? variant === 'engine'
      ? -G80.tenderLength / 2
      : variant === 'tender'
        ? ((short === 'g9' ? G9.length : G80.length) - G80.tenderLength) / 2
        : 0
    : variant === 'engine'
      ? -G81_ENGINE_CENTER
      : variant === 'tender'
        ? -G81_TENDER_CENTER
        : 0;
