import { wagonLegends } from './goods-wagon-lettering';
import { wallSpec } from './lettering/lettering';
import { point } from './modular/assembly';
import type { Container } from './scene';

export function summerSigns(
  car: Container,
  angle: number,
  flat: boolean,
  fourth: boolean,
  number: string,
) {
  const labels = summerEmblem(car, angle, flat, fourth);
  const rows: [string, number, number, number][] = fourth
    ? [
        ['4', -2.74, 1.63, 0.22],
        ['4', 2.74, 1.63, 0.22],
      ]
    : [
        ['K.Sächs.', 2.01, 2.59, 0.127],
        ['Sts.E.B.', 2.01, 2.405, 0.127],
      ];
  if (number) rows.push([number, -2.01, fourth ? 2.56 : 2.39, 0.166]);
  for (const s of [-1, 1])
    for (const [text, x, z, h] of rows)
      labels.add(
        { text, fill: fourth ? 0xf5ebca : gold, anchor: [0.5, 0.5] },
        wallSpec(point(s * x, s * 1.562, z), angle, s, h / 32),
      );
  labels.mount();
}

const gold = 0xe6c37a;
function summerEmblem(
  car: Container,
  angle: number,
  flat: boolean,
  fourth: boolean,
) {
  return wagonLegends(
    car,
    angle,
    flat,
    fourth
      ? [{ mark: 'sachsen', x: 0, y: 1.63, z: 1.81, height: 0.31 }]
      : [
          {
            mark: 'saxonCrown',
            x: -2.01,
            reverseX: 2.01,
            y: 1.557,
            z: 2.58,
            height: 0.13,
            emblemTint: gold,
          },
        ],
  );
}
