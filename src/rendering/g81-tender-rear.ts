import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { G81 } from './g81-spec';
export function g81TenderRear() {
  const rear = G81.tenderTankRear;
  return [
    ...waterRim(),
    ...rearChest(),
    box(rear - 0.16, -1.04, 2.23, 0.2, 2.08, 0.045, G81.green),
    box(rear - 0.16, -1.04, 2.01, 0.2, 2.08, 0.035, G81.black),
    ...[-0.84, 0.84].map((y) =>
      box(rear - 0.07, y - 0.045, 1.97, 0.1, 0.09, 0.39, G81.black),
    ),
    box(rear - 0.05, -1.04, 1.45, 0.045, 2.08, 0.51, G81.black),
    ...[-0.91, -0.3, 0.3, 0.91].map((y) =>
      box(rear - 0.11, y - 0.025, 1.52, 0.035, 0.05, 0.33, G81.green),
    ),
  ];
}
function waterRim() {
  const rear = G81.tenderTankRear;
  const path = [
    [-7.32, -1.23],
    [rear + 0.2, -1.23],
    [rear + 0.05, -1.08],
    [rear + 0.05, 1.08],
    [rear + 0.2, 1.23],
    [-7.32, 1.23],
  ];
  return path
    .slice(1)
    .map(([x, y], i) =>
      tube(
        point(path[i][0], path[i][1], G81.tenderDeckZ + 0.05),
        point(x, y, G81.tenderDeckZ + 0.05),
        0.035,
        G81.green,
      ),
    );
}

function rearChest() {
  return [
    box(-8.46, -0.4, 1.23, 0.28, 0.8, 0.32, G81.green),
    box(-8.47, -0.42, 1.55, 0.3, 0.84, 0.035, G81.green),
    ...[-0.27, 0.27].map((y) =>
      box(-8.48, y - 0.025, 1.48, 0.025, 0.05, 0.075, G81.black),
    ),
  ];
}
