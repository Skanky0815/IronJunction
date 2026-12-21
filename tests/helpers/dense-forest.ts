import { VegetationSpace } from '../../src/rendering/vegetation-space';
import { planVegetation } from '../../src/rendering/vegetation-layout';

export function denseForest(seed: number) {
  const area = { left: -900, right: 3900, top: 0, bottom: 800 };
  const clearings = new VegetationSpace();
  clearings.add({ ...area, top: 330, bottom: 370 });
  clearings.add({ left: 500, top: 200, right: 700, bottom: 400 });
  for (let left = -800; left < 3500; left += 180) {
    for (const top of [70, 230, 450, 680]) {
      clearings.add({ left, top, right: left + 95, bottom: top + 55 });
    }
  }
  clearings.add({ left: 0, top: 520, right: 400, bottom: 730 });
  return planVegetation(seed, area, clearings);
}
