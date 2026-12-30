import { badExpress } from '../shared/bad-express';
import { badDoorShift } from './bad-express';
import { wagonLegends } from './goods-wagon-lettering';
import { wallSpec } from './lettering/lettering';
import { point, placeAssembly, transform } from './modular/assembly';
import { Container } from './scene';
import { pw4Parcels } from './pw4-parcels';

export function badParcels(angle: number) {
  const parts = pw4Parcels([-2.65, 2.65]).map((p) => ({
    ...p,
    parent: undefined,
    id: p.id.replace('pw4:', 'express:'),
  }));
  return placeAssembly({ id: 'express', parts }, {}).map((p) => ({
    ...p,
    position: transform(p.position, point(), angle),
    angle: p.angle + angle,
  }));
}
function doorSign(
  wall: number,
  end: number,
  angle: number,
  flat: boolean,
  serial: string,
) {
  const object = new Container();
  const x = end * 2.65;
  const legends = wagonLegends(
    object,
    angle,
    flat,
    { mark: 'baden', x, y: 1.55, z: 2.73, height: 0.22 },
    1,
    0,
    [wall],
  );
  for (const [text, z, h] of [
    ['BADEN', 2.48, 0.108],
    [serial, 2.33, 0.122],
  ] as const)
    legends.add(
      { text, fill: 0xe6ddbb, align: 'center', anchor: [0.5, 0.5] },
      wallSpec(point(x, wall * 1.55, z), angle, wall, h / 32),
    );
  legends.mount();
  return { object, wall, end };
}
export function attachBadVan(
  root: Container,
  angle: number,
  flat: boolean,
  number?: string,
) {
  const serial = number?.match(/\d+$/)?.[0] ?? badExpress.badPw06.number;
  const signs = [-1, 1].flatMap((wall) =>
    [-1, 1].map((end) => doorSign(wall, end, angle, flat, serial)),
  );
  for (const sign of signs) root.addChild(sign.object);
  return (open: number, side: number) => {
    for (const { object, wall, end } of signs) {
      const shift = badDoorShift(wall, end, open, side);
      object.position.set(shift * Math.cos(angle), shift * Math.sin(angle));
    }
  };
}
