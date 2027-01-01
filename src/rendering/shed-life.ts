import { bench, carryTray, FISH_PERIOD } from './fish-life';
import { carryingSack } from './freight-sacks';
import { checkManifest } from './harbour-life';
import { freightCrate, CRATE_SIZES } from './luggage-crate';
import { point, type PlacedPart } from './modular/assembly';
import { box } from './platform-primitives';
import { GOODS_SHED } from './village-goods-shed';

const deck = GOODS_SHED.floor;
const lane = (GOODS_SHED.depth + GOODS_SHED.trackRamp) / 2;
const crate = freightCrate(-0.3, -0.225, 0, CRATE_SIZES.small);
export const mailBag = [
  ...carryingSack(0, 0, 0, 'mixed'),
  box(-0.036, -0.14, 0.341, 0.072, 0.28, 0.009, 0x683629),
  box(-0.07, -0.08, 0.351, 0.14, 0.1, 0.006, 0xe9dbb9),
];

function dispatch(key: string, door: number, load: PlacedPart['shapes']) {
  const origin = point(door, lane, deck);
  const benches = [-0.58, 4.58].map((x) => ({
    id: key + ':bench:' + x,
    position: point(door + x, lane, deck),
    angle: 0,
    origin: point(),
    shapes: bench(0.76),
  }));
  return {
    key,
    center: point(door + 2, lane),
    radius: 6,
    period: FISH_PERIOD,
    idle: () => benches,
    moving: (t: number) => [
      ...benches,
      ...carryTray(t, origin, load, false),
      ...(key === 'schuppen'
        ? checkManifest(t % 6, point(door + 5.55, lane, deck))
        : []),
    ],
  };
}
export const shed = dispatch('schuppen', -6, crate);
export const mail = dispatch('post', 6, mailBag);
