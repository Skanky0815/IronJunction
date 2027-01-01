import { bunkerParts } from './coal-bunker-model';
import { placeAssembly, point, transform } from './modular/assembly';
import { street } from './ramp-life';
import { STOCK_STEPS } from './stock-levels';

const yard = street.center;
const rear = point(yard.x - 2.8, yard.y + 0.5, 0.012);
const bays = Array.from({ length: STOCK_STEPS + 1 }, (_, level) => {
  const parts = bunkerParts((1.05 * level) / STOCK_STEPS).filter(
    (p) => p.id === 'bansen' || p.id === 'coal-stock',
  );
  return placeAssembly({ id: 'dealer', parts }, {}).map((p) => ({
    ...p,
    position: transform(p.position, rear, Math.PI),
    angle: p.angle + Math.PI,
  }));
});
export const coalDealer = {
  ...street,
  key: 'kohlehandel',
  idle: (level = 0) => [...street.idle(), ...bays[level]],
  moving: (t: number, level: number) => [
    ...street.moving(t, 1),
    ...bays[level],
  ],
};
