import { BAVARIAN_LOCO_PAINT as colors } from './bavarian-loco-paint';
export { bavarianEnamel as s36Enamel } from './bavarian-loco-paint';
export type S36Paint = ReturnType<typeof s36Paint>;
export type S36Finish = 'draft' | 'green' | 'brown';
export function s36Paint(finish: S36Finish) {
  const { black, red, darkRed } = colors;
  const lined = finish === 'draft';
  const body = lined ? colors.draftGreen : colors.green;
  const frame = lined ? red : body;
  return {
    lined,
    body,
    frame,
    frameShadow: lined ? darkRed : colors.shadow,
    wheels: finish === 'green' ? body : red,
    axle: lined ? darkRed : black,
    groove: lined ? red : black,
    smokebox: lined ? body : black,
    stackRim: lined ? colors.gold : black,
    rearBeam: lined ? black : body,
  };
}
