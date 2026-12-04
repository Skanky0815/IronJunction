import {
  t11FrontApronX,
  t11FrontStepX,
  t11FrontSheetThickness,
  t11FrontLampCenterZ,
} from './t11-front-apron';
import { point } from './modular/assembly';
import { box, surface } from './platform-primitives';
import { T11 } from './t11-spec';

const clearanceRadius = T11.leadingRadius + 0.12;
const bottom = T11.radius - 0.1;
const frontBottom = T11.frontBufferBeamBottomZ;
const rearOpening = Math.sqrt(
  clearanceRadius ** 2 - (bottom - T11.leadingRadius) ** 2,
);

const frontOpening = Math.sqrt(
  clearanceRadius ** 2 - (frontBottom - T11.leadingRadius) ** 2,
);

export function t11FrameCheek(side: number) {
  const y = side * 0.6 - 0.07;
  const rear = T11.leadingAxle - rearOpening,
    front = T11.leadingAxle + frontOpening;
  return [
    ...rearFrame(rear, y),
    ...Array.from({ length: 16 }, (_, i) => {
      const a = rear + (i * (front - rear)) / 16;
      const b = rear + ((i + 1) * (front - rear)) / 16;
      return archStrip(a, b, y);
    }).flat(),
    ...frontFrame(front, y),
  ];
}
function archStrip(a: number, b: number, y: number) {
  const height = (x: number) =>
    T11.leadingRadius +
    Math.sqrt(Math.max(0, clearanceRadius ** 2 - (x - T11.leadingAxle) ** 2));
  const outline = [
    point(a, y, height(a)),
    point(b, y, height(b)),
    point(b, y, T11.deckZ + 0.065),
    point(a, y, T11.deckZ + 0.065),
  ];
  const front = outline.map((p) => ({ ...p, y: p.y + 0.14 }));
  return [
    surface(outline, T11.red),
    surface([...front].reverse(), T11.red),
    ...outline.map((p, i) => {
      const next = (i + 1) % outline.length;
      return surface([p, front[i], front[next], outline[next]], T11.red);
    }),
  ];
}

function frontFrame(start: number, y: number) {
  const rear = t11FrontApronX - t11FrontSheetThickness;
  const front = t11FrontStepX - t11FrontSheetThickness;
  return [
    [start, rear, T11.deckZ + 0.065],
    [rear, front, t11FrontLampCenterZ - t11FrontSheetThickness],
    [front, T11.frameFront, T11.frontBufferBeamTopZ],
  ].map(([a, b, top]) =>
    box(a, y, frontBottom, b - a, 0.14, top - frontBottom, T11.red),
  );
}

function rearFrame(end: number, y: number) {
  const floorBottom = T11.cabFloorZ - T11.cabFloorThickness;
  const rearRise = T11.axles[0] - T11.radius - 0.1;
  return [
    [T11.frameRear, rearRise, floorBottom, T11.frontBufferBeamBottomZ],
    [rearRise, T11.cabFront, floorBottom, bottom],
    [T11.cabFront, end, T11.cylinderTopZ, bottom],
  ].map(([a, b, top, base]) =>
    box(a, y, base, b - a, 0.14, top - base, T11.red),
  );
}
