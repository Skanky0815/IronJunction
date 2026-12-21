import { LOCO_PAINT } from './loco-paint';
const draftGreen = 0x203f32,
  bavarianGreen = 0x39452e,
  shadow = 0x283121;
export const s36Enamel = new Set([
  LOCO_PAINT.black,
  LOCO_PAINT.red,
  LOCO_PAINT.darkRed,
  draftGreen,
  bavarianGreen,
  shadow,
]);
export type S36Paint = ReturnType<typeof s36Paint>;
export type S36Finish = 'draft' | 'green' | 'brown';
export function s36Paint(finish: S36Finish) {
  const { black, red, darkRed } = LOCO_PAINT;
  const lined = finish === 'draft';
  const body = lined ? draftGreen : bavarianGreen;
  const frame = lined ? red : body;
  return {
    lined,
    body,
    frame,
    frameShadow: lined ? darkRed : shadow,
    wheels: finish === 'green' ? body : red,
    axle: lined ? darkRed : black,
    groove: lined ? red : black,
    smokebox: lined ? body : black,
    stackRim: lined ? 0xd4a752 : black,
    rearBeam: lined ? black : body,
  };
}
