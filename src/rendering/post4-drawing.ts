import { coachLayer, paintCoachLayer } from './compartment-coach-paint';
import type { MaterialPalette } from './coal-materials';
import { wagonLegends } from './goods-wagon-lettering';
import { coachPlates } from './coach-plates';
import { wallSpec } from './lettering/lettering';
import { placeAssembly, point, transform } from './modular/assembly';
import { postalDoors } from './post4-model';
import type { Container } from './scene';

export const post4Plates = [-4.19, 4.43].map((x) => ({
  ...coachPlates.pwpost,
  x,
  height: 0.51,
  z: 2.52,
  postalTitle: 'Kaiserlich Deutsche Post',
}));
export const post4Text: [string, number, number][] = [
  ['2874', -7.17, 3.2],
  ['2874', 7.05, 3.2],
  ['Bahnpostamt Nr. 2 · Halle', 0, 1.18],
];
export function post4Lettering(root: Container, angle: number, side: boolean) {
  const legends = wagonLegends(root, angle, side, post4Plates);
  for (const s of [-1, 1])
    for (const [text, x, z] of post4Text) {
      legends.add(
        { text, fill: 0xe9cc78, anchor: [0.5, 0.5] },
        wallSpec(
          point(x, s * (z > 2 ? 1.464 : 1.452), z),
          angle,
          s,
          (z > 2 ? 0.15 : 0.08) / 32,
        ),
      );
    }
  legends.mount();
}
function leaves(angle: number, open: number, side: number) {
  return placeAssembly(
    {
      id: 'pw4',
      parts: [
        { id: 'pw4', origin: point(), shapes: [] },
        ...postalDoors(open, side),
      ],
    },
    {},
  )
    .slice(1)
    .map((p) => ({
      ...p,
      position: transform(p.position, point(), angle),
      angle: p.angle + angle,
    }));
}
export function attachPost4(
  root: Container,
  materials: MaterialPalette,
  angle: number,
  side: boolean,
) {
  const layer = coachLayer(leaves(angle, 0, 0), materials, side);
  root.addChild(layer);
  post4Lettering(root, angle, side);
  let last = '0:0';
  return (open: number, which: number) => {
    const key = open + ':' + which;
    if (key === last) return;
    last = key;
    layer.clear();
    paintCoachLayer(layer, leaves(angle, open, which), materials, side);
  };
}
