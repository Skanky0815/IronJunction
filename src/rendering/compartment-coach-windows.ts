import { box } from './platform-primitives';

export function coachWindow(
  x: number,
  side: number,
  width: number,
  frosted: boolean,
) {
  const y = side * 1.418 - 0.015,
    padding = width > 0.8 ? 0.05 : 0.07;
  return [
    {
      ...box(
        x - padding,
        y,
        2.09,
        width + padding * 2,
        0.03,
        0.94,
        frosted ? 0xf0f0e8 : 0x78918f,
        frosted ? 'coachFrostedGlass' : 'litGlass',
      ),
      alpha: frosted ? 1 : 0.18,
    },
    windowReflection(x, side, frosted),
    ...(width > 0.8 ? [windowMullion(x, side, width)] : []),
  ];
}
function windowMullion(x: number, side: number, width: number) {
  return box(
    x + width / 2 - 0.012,
    side * 1.451 - 0.012,
    2.09,
    0.024,
    0.024,
    0.94,
    0x39463b,
  );
}

function windowReflection(x: number, side: number, frosted: boolean) {
  const strip = box(
    x + 0.045,
    side * 1.436 - 0.006,
    2.16,
    0.022,
    0.012,
    0.76,
    frosted ? 0xf8f8ef : 0xa7bab5,
    frosted ? 'coachFrostedGlass' : undefined,
  );
  return frosted ? strip : { ...strip, alpha: 0.35 };
}
