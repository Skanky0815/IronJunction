import { wagonClass } from '../../simulation/wagon-classes';

export function wagonGoods(model: string) {
  return wagonClass(model)?.goods ?? [];
}

export function regularGoods(model: string) {
  return wagonGoods(model)
    .map((g) => g.commodity)
    .filter((id) => id !== 'Bier');
}
