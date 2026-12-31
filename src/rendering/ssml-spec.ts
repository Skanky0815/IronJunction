import type { IndustrialLoad } from './industrial-load';
import { flatWagonSpec, type FlatWagonSpec } from './flat-wagon-spec';
import { SSML_GEOMETRY as SSML } from '../shared/ssml-geometry';
export { SSML_GEOMETRY as SSML } from '../shared/ssml-geometry';
export const ssmlFlatSpec: FlatWagonSpec = {
  ...flatWagonSpec('iid5-cab'),
  rail: true,
  length: SSML.length,
  axleBase: 10,
  halfWidth: SSML.halfWidth,
  halfDeck: 7.53,
  shift: 0.445,
  stakes: 6,
};
export type SsmlLoad = IndustrialLoad | 'empty' | 'boards' | 'boards-low';
export type SsmlMotion = {
  wheel: number;
  door: number;
  front: number;
  rear: number;
};
export const stillSsml = (): SsmlMotion => ({
  wheel: 0,
  door: 0,
  front: 0,
  rear: 0,
});
