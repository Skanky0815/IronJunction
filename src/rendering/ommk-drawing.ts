import { type Railway } from '../shared/railways';
import { goodsPlates, ownedPlate } from './goods-wagon-plates';
import { wagonLegends } from './goods-wagon-lettering';
import { Container } from 'pixi.js';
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
) {
  const object = new Container({ label: `vehicle:ommk:${v}` });
  addOmmkMotion(object, v, omkPalette(materials), angle, side, fill);
  lettering(object, v, angle, side, mark);
  return object;
}
function lettering(
  object: Container,
  v: OmmkVariant,
  angle: number,
  side: boolean,
  mark: Railway,
) {
  const spec = ommkSpec(v);
  const legends = wagonLegends(
    object,
    angle,
    side,
    ownedPlate(goodsPlates.ommk(spec), mark),
  );
  legends.mount();
}
