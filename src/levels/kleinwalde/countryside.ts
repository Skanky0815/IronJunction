import { composite, sample } from '../../simulation/geometry';
import { countryLane, strips } from '../country-lanes';
import { approachSegments } from './plan';
import type { VillageSite } from '../scenery';

const line = composite(approachSegments);
function roadside(d: number, offset: number): [number, number] {
  const p = sample(line, d);
  return [p.x - offset * Math.sin(p.angle), p.y + offset * Math.cos(p.angle)];
}
function outerPlots(side: number) {
  const cuts = [0, 78, 148, 220, 315, 376, 455, 530, 613, 690, 736];
  return cuts.slice(1).map((end, i) => {
    const start = cuts[i] + 3,
      stop = end - 3;
    const edge = side * (88 + 6 * Math.sin(i + side));
    return [
      ...roadside(start, edge),
      ...roadside(stop, edge + side * 2),
      ...roadside(stop, side * 233),
      ...roadside(start, side * 230),
    ];
  });
}
function forestLane(side: number) {
  const posts = Array.from({ length: 31 }, (_, i) =>
    roadside(i * 25, side * (76 + 2 * Math.cos(i / 2))),
  );
  if (side < 0) posts.push([-17, -55]);
  else posts.push([-84, 48], [47, 24]);
  return countryLane(2.5, ...posts);
}

export const outskirts: VillageSite[] = [
  ['church', 72, -55, 0],
  ['pond', 94, -50, 0],
  ['bench', 92, -44, 0],
  ['single-rear', 52, -34, 0],
  ['croft', 91, -34, 0],
  ['milk', 100, -29, 0],
  ['double-rear', 384, -37, 0.07],
  ['shed', 401, -35, 0],
  ['firehouse', 426, -32, 0.14],
  ['pump', 417, -26, 0],
  ['barn', 358, 56, Math.PI],
  ['shed', 370, 54, Math.PI],
  ['croft', 392, 54, Math.PI],
  ['pond', 407, 55, 0],
  ['barn', 73, 54, Math.PI],
  ['pump', 85, 49, 0],
];
export const outerFields = [
  ...outerPlots(-1),
  ...strips([-94, -212, 246, 88], [4, 2, 3]),
  ...strips([160, -218, 154, 76], [3, 5]),
  ...strips([153, 144, 145, 66], [2, 3]),

  ...outerPlots(1),
  ...strips([34, -77, 77, 12], [3, 4]),
  ...strips([318, -186, 168, 111], [4, 2, 3]),
  ...strips([50, 79, 98, 123], [3, 2, 4]),
  ...strips([308, 76, 118, 128], [4, 3]),
  ...strips([447, 47, 156, 141], [3, 2]),
];
export const paths = [
  ...forestLane(1),
  ...forestLane(-1),
  ...countryLane(3.2, [72, -27], [72, -52]),
  ...countryLane(2.5, [60, -43], [72, -43], [92, -42]),
  ...countryLane(3, [418, -22], [422, -27], [429, -27]),
  ...countryLane(
    2.7,
    [410, 22],
    [414, 43],
    [388, 45],
    [310, 43],
    [230, 35],
    [152, 22],
    [47, 24],
  ),
  ...countryLane(2.6, [358, 44], [358, 53]),
  ...countryLane(2.4, [392, 45], [392, 51]),
  ...countryLane(3, [55, 27], [63, 45], [89, 46], [115, 42]),
  ...countryLane(2.6, [73, 45], [73, 53]),
  ...countryLane(2.6, [328, 43], [328, 48]),
  ...countryLane(2.6, [115, 42], [115, 45]),
  ...countryLane(3, [411, -23], [411, -56], [340, -58]),
];
