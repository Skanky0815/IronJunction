import { box } from './platform-primitives';
import { T11, t11Part } from './t11-spec';

export const t11FrontApronX = T11.smokeboxFootFrontX;
export const t11FrontSheetThickness = 0.025;
const sheetThickness = t11FrontSheetThickness;
export const t11FrontLampBaseZ = T11.frontBufferBeamTopZ + sheetThickness;
export const t11FrontLampCenterZ = T11.frontBufferBeamTopZ + 0.2;
export function t11FrontApron(flat = false, front = t11FrontApronX) {
  if (flat)
    return t11Part(
      'front-apron',
      steppedSheet(T11.cabFloorZ - 2 * sheetThickness, front),
    );
  return t11Part('front-apron', [
    ...steppedSheet(),
    ...upperSheet(),
    ...sideEdges(),
  ]);
}
function steppedSheet(top = T11.deckZ + 0.065, rear = t11FrontApronX) {
  const t = sheetThickness,
    base = T11.frontBufferBeamTopZ;
  return [
    [rear - t, base, T11.frameFront + 0.08 - rear + t, t],
    [rear - t, base, t, top - base + 2 * t],
  ].map(([x, z, width, height]) =>
    box(x, -1.27, z, width, 2.54, height, T11.black),
  );
}
function sideEdges() {
  return [-1, 1].map((side) =>
    box(
      T11.smokeboxFootRearX,
      side * 1.245 - 0.01,
      T11.deckZ + 0.065 - 0.04,
      t11FrontApronX - sheetThickness - T11.smokeboxFootRearX,
      0.02,
      0.04,
      T11.red,
    ),
  );
}

function upperSheet() {
  const t = sheetThickness,
    top = T11.deckZ + 0.065,
    r = T11.smokeboxFootRearX;
  return [
    [r, top, t11FrontApronX - r, t],
    [r - t, top, t, T11.boilerBottomZ - top + t],
    [T11.tankFront, T11.boilerBottomZ, r - T11.tankFront, t],
  ].map(([x, z, length, height]) =>
    box(x, -1.27, z, length, 2.54, height, T11.black),
  );
}
export function t11FrontBox() {
  const z = t11FrontLampBaseZ,
    top = t11FrontLampCenterZ + 0.22;
  return t11Part('front-box', [
    box(4.46, -0.82, z, 0.24, 1.64, top - z, T11.black),
    box(4.45, -0.83, top, 0.26, 1.66, 0.025, T11.black),
  ]);
}
