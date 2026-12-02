import { MAX_WEATHERING } from '../simulation/vehicle-variants';

const CLEAN = [0xff, 0xff, 0xff];
const WORN = [0xa8, 0x9f, 0x8c];

export function weatheringTint(weathering: number) {
  const t = Math.min(1, Math.max(0, weathering / MAX_WEATHERING));
  return CLEAN.reduce((tint, clean, i) => {
    const channel = Math.round(clean + (WORN[i] - clean) * t);
    return (tint << 8) | channel;
  }, 0);
}
