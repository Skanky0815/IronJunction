import type { Part } from './modular/assembly';
import { LOCO_PAINT as c } from './loco-paint';
import { G81 } from './g81-spec';
export const mecklenburgPaint = enginePaint(
  0x243b30,
  0x375143,
  0x722c27,
  0x53221e,
  0xd0a85a,
);
export const elsassPaint = [
  0x24352a, 0x354a39, 0x812d22, 0x61231d, 0xc67839,
] as const;
export const oldenburgPaint = [
  0x304637, 0x425947, 0x883b30, 0x622b21, 0xc0a164,
] as const;
export const badenPaint = [0x1c1c1d, 0x29292a, 0x733931, 0x592c27] as const;
export const wuerttembergPaint = [
  0x333538, 0x414345, 0x71372e, 0x542a24,
] as const;
export function enginePaint(
  body: number,
  light: number,
  red: number,
  dark: number,
  lining?: number,
  motion = 0xb1aa98,
) {
  const colours = new Map([
    [c.green, body],
    [c.greenLight, light],
    [c.red, red],
    [c.darkRed, dark],
    [G81.lining, lining],
  ]);

  return function paint(rim: boolean, shape: Part['shapes'][number]) {
    const color =
      shape.color === c.motion
        ? rim
          ? 0x94897a
          : motion
        : colours.get(shape.color);
    return color === undefined ? shape : { ...shape, color };
  };
}

export const oldenburgTenderPaint = enginePaint(
  0x384735,
  0x4c5d46,
  0x932c28,
  0x70221f,
);
