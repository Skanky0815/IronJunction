import { saxSsmlStyles } from '../shared/ssml-geometry';
import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
export const saxSsmlNumbers = saxSsmlStyles.map((s) => s.number);
export function saxSsmlWagon(number: string, boards = false) {
  const model = saxSsmlStyles.find((s) => s.number === number)!.model;
  const c = wagonClasses.find((item) => item.model === model)!;
  const v = wagonVehicle(c, {
    id: 'saxssml-' + number,
    number,
    owner: 'K.Sächs.Sts.E.B.',
    administration: 'sachsen',
  });
  const cargo = c.goods?.find((g) => g.commodity === 'Schnittholz');
  if (boards && cargo) {
    v.cargo = cargo.commodity;
    v.load = cargo.amount;
  }
  return v;
}
export function saxSsmlDefaults() {
  return saxSsmlNumbers
    .flatMap((number, i) =>
      [i ? 'model' : 'boards', 'side', 'opposite'].map((view, j) => ({
        id: 'SS' + i + j,
        kind: 'ssml:' + number + ':' + view,
        x: i ? 11 : -11,
        y: j * 10 - 12,
        angle: [0.18, 0, Math.PI][j],
      })),
    )
    .concat([{ id: 'REF', kind: 'interlocking', x: 0, y: 18, angle: 0 }]);
}
