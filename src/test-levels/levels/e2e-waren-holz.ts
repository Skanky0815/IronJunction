import { wagonClasses } from '../../simulation/wagon-classes';
import { wagonVehicle } from '../../simulation/wagon-vehicles';
import { loadingZone } from '../../simulation/loading-zones';
import { parked, type TestLevel } from '../kit';
import { sawmillStock } from '../kit-sawmill-stock';

export const level: TestLevel = {
  id: 'e2e-waren-holz',
  title: { name: 'Sägewerk', kind: 'Holzvergleich' },
  build() {
    const s = sawmillStock(1, 1);
    const zone = loadingZone(s.network, 'sawLogs');
    const middle = (zone.low + zone.high) / 2;
    for (const [i, key] of ['omk', 'smlru', 'smlru', 'omk'].entries()) {
      const v = woodWagon(key, i),
        id = v.id;
      s.vehicles[id] = v;
      s.consists.push(
        parked(
          id,
          [id],
          'sawLogs',
          middle + (i - 1.5) * 14 + v.length / 2,
          'Holzvergleich',
        ),
      );
    }
    return s;
  },
};

function woodWagon(key: string, i: number) {
  const spec = wagonClasses.find((c) => c.key === key)!;
  const id = 'holz-' + i;
  const v = wagonVehicle(spec, {
    id,
    number: spec.mark + ' ' + (i + 1),
    owner: 'Testgleis',
  });
  v.facing = i % 2 ? 1 : -1;
  v.cargo = i === 2 ? 'Schnittholz' : i === 3 ? 'Leer' : 'Rundholz';
  v.load =
    i === 3 ? 0 : spec.goods!.find((g) => g.commodity === v.cargo)!.amount;
  return v;
}
