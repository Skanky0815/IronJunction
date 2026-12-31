import { type Railway } from '../shared/railways';
import { goodsPlates, ownedPlate } from './goods-wagon-plates';
import { wagonLegends } from './goods-wagon-lettering';
import { Container } from './scene';
import { addOmmkMotion } from './ommk-motion';
import { omkPalette } from './omk-paint';
import { ommkSpec, type OmmkVariant } from './ommk-spec';
import type { MaterialPalette } from './coal-materials';
export function createOmmk(
  v: OmmkVariant,
  materials: MaterialPalette,
  angle = 0,
  side = false,
  fill = 1,
  mark: Railway = 'preussen',
  number?: string,
) {
  const object = new Container({ label: `vehicle:ommk:${v}` });
  addOmmkMotion(object, v, omkPalette(materials), angle, side, fill);
  lettering(object, v, angle, side, mark, number);
  return object;
}
function lettering(
  object: Container,
  v: OmmkVariant,
  angle: number,
  side: boolean,
  mark: Railway,
  number?: string,
) {
  const spec = ommkSpec(v);
  const plate = ommkPlate(spec, mark, number);
  const legends = wagonLegends(object, angle, side, plate);
  legends.mount();
}

export function ommkPlate(
  spec: ReturnType<typeof ommkSpec>,
  mark: Railway = 'preussen',
  number?: string,
) {
  const plate = ownedPlate(goodsPlates.ommk(spec), mark);
  const serial = number?.match(/^Ommk\(u\) (\d+)$/)?.[1];
  if (serial && plate.caption && mark === 'sachsen' && !spec.high)
    plate.caption.lines = [serial, 'Ommk(u)'];
  return plate;
}
