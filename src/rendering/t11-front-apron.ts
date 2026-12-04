import { box } from './platform-primitives';
import { T11, t11Part } from './t11-spec';

export const t11FrontApronX = T11.smokeboxFootFrontX;
export const t11FrontSheetThickness = 0.025;
export const t11FrontStepX = T11.frameFront - 0.145;
const sheetThickness = t11FrontSheetThickness;
const riserX = t11FrontStepX;
export const t11FrontLampBaseZ = T11.frontBufferBeamTopZ + sheetThickness;
export const t11FrontLampCenterZ = T11.frontBufferBeamTopZ + 0.2;
export function t11FrontApron() {
  return t11Part('front-apron', [
    ...steppedSheet(),
    ...upperSheet(),
    ...sideEdges(),
  ]);
}
function steppedSheet() {
  const t = sheetThickness,
    base = T11.frontBufferBeamTopZ;
  const middle = t11FrontLampCenterZ,
    top = T11.deckZ + 0.065;
  const rear = t11FrontApronX,
    frontWidth = T11.frameFront + 0.08 - riserX + t;
  return [
    [riserX - t, base, frontWidth, t],
    [riserX - t, base, t, middle - base],
    [rear - t, middle - t, riserX - rear + t, t],
    [rear - t, middle - t, t, top - middle + 2 * t],
  ].map(([x, z, width, height]) =>
    box(x, -1.27, z, width, 2.54, height, T11.black),
  );
}
function sideEdges() {
  return [-1, 1].map((side) =>
    box(
      3.12,
      side * 1.245 - 0.01,
      T11.deckZ + 0.065 - 0.04,
      t11FrontApronX - 3.12,
      0.02,
      0.04,
      T11.red,
    ),
  );
}

function upperSheet() {
  const t = sheetThickness,
    top = T11.deckZ + 0.065;
  return [
    box(3.12, -1.27, top, t11FrontApronX - 3.12, 2.54, t, T11.black),
    box(3.12 - t, -1.27, top, t, 2.54, T11.boilerBottomZ - top + t, T11.black),
    box(
      T11.tankFront,
      -1.27,
      T11.boilerBottomZ,
      3.12 - T11.tankFront,
      2.54,
      t,
      T11.black,
    ),
  ];
}
export function t11FrontBox() {
  const z = t11FrontLampCenterZ;
  return t11Part('front-box:left', [
    box(4.46, -1.14, z, 0.24, 0.3, 0.22, T11.black),
    box(4.45, -1.15, z + 0.22, 0.26, 0.32, 0.025, T11.black),
  ]);
}
