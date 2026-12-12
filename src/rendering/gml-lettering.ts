import { type Railway } from '../shared/railways';
import { goodsPlates, ownedPlate } from './goods-wagon-plates';
import { wagonLegends } from './goods-wagon-lettering';
import type { Container } from 'pixi.js';

export function gmlLettering(
  root: Container,
  cab: boolean,
  angle: number,
  sideView: boolean,
  mark: Railway = 'preussen',
) {
  const legends = wagonLegends(
    root,
    angle,
    sideView,
    ownedPlate(goodsPlates.gml(cab), mark),
  );
  legends.mount();
}
