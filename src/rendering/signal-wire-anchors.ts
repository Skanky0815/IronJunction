import { point } from './modular/assembly';

export const signalWireAnchors = () => ({
  ground: point(),
  wireIn: point(-0.05, -0.08, 0.16),
  wireOut: point(0.05, -0.08, 0.22),
  wireApproach: point(0, -0.65),
});
