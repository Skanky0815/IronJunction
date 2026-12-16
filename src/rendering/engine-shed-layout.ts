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
  backWindows: [-3.2, 3.2],
  lantern: 11,
  smoke: [-9, 9],
  annex: true,
};
export type ShedSpec = typeof ENGINE_SHED;
export const SINGLE_ENGINE_SHED: ShedSpec = {
  ...ENGINE_SHED,
  length: 20,
  width: 7.2,
  rise: 2.2,
  gates: [0],
  backWindows: [0],
  lantern: 7,
  smoke: [-4, 4],
  annex: false,
};
export const SHED_HALF_LENGTH = ENGINE_SHED.length / 2;
export const SHED_HALF_WIDTH = ENGINE_SHED.width / 2;

let current: ShedSpec = ENGINE_SHED;
export const shed = () => current;
export const hx = () => current.length / 2;
export const hy = () => current.width / 2;

export function withShed<T>(spec: ShedSpec, build: () => T): T {
  const previous = current;
  current = spec;
  try {
    return build();
  } finally {
    current = previous;
  }
}
export const SHED_BRICK = 0xa2654b;
export const SHED_STONE = 0xa39a84;
export const SHED_TIMBER = 0x6f5a41;
export const SHED_GATE = 0x3e5547;
export const SHED_IRON = 0x3f463f;
export const SHED_BATTEN = 0x5a4734;

export function shedRoofProfile(): BuildingRoofProfile {
  const { eave, rise, overhang } = shed();
  return {
    halfLength: hx() + overhang,
    halfDepth: hy() + overhang,
    eave: eave - (overhang * rise) / hy(),
    rise: rise + (overhang * rise) / hy(),
    hip: false,
    yaw: 0,
    drainX: hx() - 0.6,
  };
}

export const shedRidge = () => shed().eave + shed().rise;
export const shedBays = () =>
  Array.from(
    { length: shed().length / shed().bay },
    (_, i) => -hx() + shed().bay * (i + 0.5),
  );

export type BoxDims = [number, number, number, number, number, number];
export const shedBrick = (d: BoxDims) => box(...d, SHED_BRICK, 'hutBrick');
export const shedStone = (d: BoxDims) => box(...d, SHED_STONE, 'platformStone');
export const shedGateWood = (d: BoxDims) =>
  box(...d, SHED_GATE, 'platformGreenWood');
export const shedIron = (d: BoxDims) => box(...d, SHED_IRON, 'platformIron');
export const shedTimber = (d: BoxDims) => box(...d, SHED_BATTEN, 'hutTimber');

export function shedFrontSegments(inner: number): [number, number][] {
  const g = shed().gateWidth / 2,
    edges = [-inner, ...shed().gates.flatMap((o) => [o - g, o + g]), inner];
  return Array.from({ length: edges.length / 2 }, (_, i) => [
    edges[2 * i],
    edges[2 * i + 1],
  ]);
}
