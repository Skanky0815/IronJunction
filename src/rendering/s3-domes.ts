import { uprightRevolve } from './g3-shapes';
import { G3 as c } from './g3-spec';
export function chimney(x: number) {
  return [
    ...uprightRevolve(
      x,
      0,
      [
        [2.91, 0.338],
        [3.02, 0.246],
        [3.2, 0.206],
        [3.23, 0.237],
        [3.27, 0.21],
        [4.14, 0.254],
        [4.16, 0.27],
        [4.2, 0.27],
        [4.2, 0.206],
        [4.05, 0.206],
      ],
      c.black,
    ),
  ];
}
export function dome(x: number) {
  return [
    ...uprightRevolve(
      x,
      0,
      [
        [2.81, 0.49],
        [2.98, 0.402],
        [3.8, 0.402],
        [3.87, 0.36],
        [3.96, 0.21],
        [3.98, 0.06],
      ],
      c.green,
    ),
  ];
}
