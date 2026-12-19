import { OT_GEOMETRY as g } from '../shared/ot-geometry';

const pitch = g.baseX / 2;
export const otDimensions = {
  ...g,
  rise: g.top - g.floor,
  lengthAt: (t: number) => g.baseX + (g.rimX - g.baseX) * t,
  widthAt: (t: number) => g.baseY + (g.rimY - g.baseY) * t,
  pitch,
  flapXs: [-2 * pitch, -pitch, 0, pitch],
  half: g.length / 2 - 0.65,
  axle: g.axleBase / 2,
};
