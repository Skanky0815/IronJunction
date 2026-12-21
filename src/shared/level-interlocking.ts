import { networkLevel } from '../levels/catalog';
import type { Leg, Network } from './types';

export type Plan = {
  numbering?: Record<string, 'listed' | 'identifier'>;
  ends?: string[];
  handLimits?: Record<string, Leg['direction']>;
  names?: Record<string, string>;
  blockLabels?: Record<string, string>;
  short?: Record<string, string>;
  via?: Record<string, string>;
  columns?: string[];
  separate?: Record<string, string>;
  homeward?: Record<string, Leg['direction']>;
};
const empty: Plan = {};
export function interlockingPlan(network: Network): Plan {
  return networkLevel(network)?.interlocking ?? empty;
}
export function switchOwner(network: Network, id: string) {
  return network.interlockings.find((box) => box.switchIds.includes(id));
}
export function handLimit(network: Network, leg: Leg) {
  return interlockingPlan(network).handLimits?.[leg.edgeId] === leg.direction;
}
export function viaLabel(network: Network, path: Leg[]) {
  const via = interlockingPlan(network).via;
  return path.map((l) => via?.[l.edgeId]).find(Boolean);
}
export function trackName(n: Network, id: string) {
  return n.edges[id].name.split(' · ')[0].replace(/^Gleis /, '');
}
export function shortTrack(n: Network, id: string) {
  const plan = interlockingPlan(n);
  const name = plan.short?.[id] ?? plan.names?.[id] ?? trackName(n, id);
  return /^\d+$/.test(name) ? 'Gl' + name : name;
}

export function shuntingTrack(n: Network, id: string) {
  return (
    !!n.edges[id]?.shuntOnly ||
    interlockingPlan(n).handLimits?.[id] !== undefined
  );
}
