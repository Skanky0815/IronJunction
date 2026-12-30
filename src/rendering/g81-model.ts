import { g83Parts, g83Anchors } from './g83-model';
import { G82, G83 } from '../shared/g9-geometry';
import { keepG82Part, g82Part, g82Anchors, g82Pilot } from './g82-model';
import { g73Part, pilotParts, g73Anchors } from './g73-model';
import { compoundFittings } from './g72-fittings';
import { driverReservoir } from './g72-cab';
import { g9Part, g9Anchors } from './g9-model';
import { keepG71Part } from './g71-model';
import { isG7, wetGoods, type GoodsVariant } from '../shared/g9-geometry';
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
function upperBody(motion: G81Motion, key: GoodsVariant) {
  const short = key === 'g83' || key === 'g82' ? false : key;
  return [
    ...g81Boiler(motion.sand, short ? G80.cabOffset : 0),
    ...g81Cab(
      short ? -1.93 : G81_CAB_REAR,
      false,
      !short || isG7(short),
      short ? -1.93 : -1.94,
      short === 'g72' || short === 'g73',
      short === 'g73',
    ),
    ...(short
      ? shortTender(
          isG7(short),
          short === 'g72' || short === 'g73',
          short === 'g73',
        )
      : key === 'g83' || key === 'g82'
        ? g81Tender(1.59, 'single', key === 'g83' ? -4.12 : -4.46)
        : g81Tender()),
    ...g81Details(),
    ...(short ? earlyFittings() : g81Fittings()),
  ];
}
function chassis(motion: G81Motion, short: GoodsVariant) {
  return [
    ...g81Frame(
      motion.rotation,
      short ? (wetGoods(short)?.drivers ?? G80.drivers) : undefined,
      short ? G80.jointOffset + 2 * (wetGoods(short)?.shift ?? 0) : 0,
      isG7(short) ? 0.745 : undefined,
    ),
    ...(short && short !== 'g82' && short !== 'g83' ? [tenderSteps()] : []),
    ...locoShuntingSteps('Preußische G 8.1', 'g81', true),
    ...g81MotionGear(
      motion.rotation,
      short ? (wetGoods(short)?.drivers ?? G80.drivers) : undefined,
    ),
  ];
}
export function modelAnchors(variant: G81Variant, short: GoodsVariant) {
  if (short === 'g83') return g83Anchors(variant);
  if (short === 'g82') return g82Anchors(variant);
  if (short === 'g73') return g73Anchors(variant);
  if (wetGoods(short)) return g9Anchors(variant, wetGoods(short));
  return short ? shortAnchors(variant) : g81Anchors(variant);
}
export function shortParts(parts: Part[], short: GoodsVariant): Part[] {
  if (short === 'g83') return g83Parts(parts);
  if (short === 'g82') return parts.filter(keepG82Part).map(g82Part);
  if (short === 'g73') return shortParts(parts, 'g72').map(g73Part);
  const g = wetGoods(short);
  return parts
    .filter((p) => keepShortPart(p) && (!isG7(short) || keepG71Part(p)))
    .map((p) => (g ? g9Part(p, g) : shortPart(p)));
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
  return finishGoods(parts, variant, motion, short);
}
function finishGoods(
  parts: Part[],
  variant: G81Variant,
  motion: G81Motion,
  short: GoodsVariant,
) {
  const ready = short ? shortParts(parts, short) : parts;
  if (short === 'g82' || short === 'g83')
    ready.push(...g82Pilot(motion.rotation, true));
  if (short === 'g73') ready.push(...pilotParts(motion.rotation, true));
  if (short === 'g72') ready.push(driverReservoir());
  if (short === 'g72' && variant !== 'chassis')
    ready.push(...compoundFittings());
  return optimizeG81Parts(ready).filter((p) =>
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
  short === 'g82' || short === 'g83'
    ? variant === 'engine'
      ? -G82.tenderLength / 2
      : variant === 'tender'
        ? ((short === 'g83' ? G83 : G82).length - G82.tenderLength) / 2
        : 0
    : short
      ? variant === 'engine'
        ? -G80.tenderLength / 2
        : variant === 'tender'
          ? ((wetGoods(short)?.length ?? G80.length) - G80.tenderLength) / 2
          : 0
      : variant === 'engine'
        ? -G81_ENGINE_CENTER
        : variant === 'tender'
          ? -G81_TENDER_CENTER
          : 0;
