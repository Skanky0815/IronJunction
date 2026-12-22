import { R33 } from '../shared/r33-geometry';
import { point as p } from './modular/assembly';
export const { water, sand, coalDepth, coalHinge, coal, step } = R33;
export const hinge = p(3.68, 0.61, 2.36),
  entryHinge = (s: number) => p(-4.13, s * 1.256, 1.495);
