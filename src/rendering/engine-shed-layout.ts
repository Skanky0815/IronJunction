import type { BuildingRoofProfile } from './building-roof-layout';
import { box } from './platform-primitives';

export const ENGINE_SHED = {
  length: 32,
  width: 12.5,
  plinth: 0.45,
  eave: 6.2,
  rise: 3.4,
  overhang: 0.45,
  wall: 0.38,
  bay: 4,
  gateWidth: 3.8,
  gateHeight: 5,
  gates: [-2.25, 2.25],
};
export const SHED_HALF_LENGTH = ENGINE_SHED.length / 2;
export const SHED_HALF_WIDTH = ENGINE_SHED.width / 2;
export const SHED_BRICK = 0xa2654b;
export const SHED_STONE = 0xa39a84;
export const SHED_TIMBER = 0x6f5a41;
export const SHED_GATE = 0x3e5547;
export const SHED_IRON = 0x3f463f;
export const SHED_BATTEN = 0x5a4734;

export function shedRoofProfile(): BuildingRoofProfile {
  const { eave, rise, overhang } = ENGINE_SHED;
  return {
    halfLength: SHED_HALF_LENGTH + overhang,
    halfDepth: SHED_HALF_WIDTH + overhang,
    eave: eave - (overhang * rise) / SHED_HALF_WIDTH,
    rise: rise + (overhang * rise) / SHED_HALF_WIDTH,
    hip: false,
    yaw: 0,
    drainX: SHED_HALF_LENGTH - 0.6,
  };
}

export const shedRidge = () => ENGINE_SHED.eave + ENGINE_SHED.rise;
export const shedBays = () =>
  Array.from(
    { length: ENGINE_SHED.length / ENGINE_SHED.bay },
    (_, i) => -SHED_HALF_LENGTH + ENGINE_SHED.bay * (i + 0.5),
  );

export type BoxDims = [number, number, number, number, number, number];
export const shedBrick = (d: BoxDims) => box(...d, SHED_BRICK, 'hutBrick');
export const shedStone = (d: BoxDims) => box(...d, SHED_STONE, 'platformStone');
export const shedGateWood = (d: BoxDims) =>
  box(...d, SHED_GATE, 'platformGreenWood');
export const shedIron = (d: BoxDims) => box(...d, SHED_IRON, 'platformIron');
export const shedTimber = (d: BoxDims) => box(...d, SHED_BATTEN, 'hutTimber');

export function shedFrontSegments(inner: number): [number, number][] {
  const g = ENGINE_SHED.gateWidth / 2,
    edges = [
      -inner,
      ...ENGINE_SHED.gates.flatMap((o) => [o - g, o + g]),
      inner,
    ];
  return Array.from({ length: edges.length / 2 }, (_, i) => [
    edges[2 * i],
    edges[2 * i + 1],
  ]);
}
