import type { GatePlan } from '../levels/road-structures';
import { pavedDeck } from './crossing-deck';
import { pavedGates, liftGate } from './paved-crossing';
import { placeAssembly } from './modular/assembly';
export function previewGates(plan?: GatePlan) {
  if (!plan) return [];
  const site = { ...plan, angle: 0 };
  return [
    ...placeAssembly({ id: 'deck', parts: [pavedDeck(site)] }, {}),
    ...pavedGates(0.55, site).map((p) => liftGate(site, p)),
  ];
}
