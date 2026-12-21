import type { Network } from '../../shared/types';
import { emptyNetwork } from '../../simulation/network-kit';
import { buildTracks } from './network';
import { buildSwitches, buildInterlockings } from './switches';
import { buildSignals } from './signals';
import { buildStopMarkers } from './stop-markers';

function tracks() {
  const n = emptyNetwork();
  buildTracks(n);
  n.interlockings = buildInterlockings();
  n.switches = buildSwitches(n.interlockings);
  return n;
}
function crossings(found: Network['crossings']) {
  return found.map((c) =>
    c.members.some((m) => m.edgeId === 'ekwLead')
      ? { ...c, name: 'EKW Westkopf', slip: 'ekwSlip' }
      : c,
  );
}
function equipment(n: Network) {
  n.signals = buildSignals(n);
  n.stopMarkers = buildStopMarkers(n);
}
export const layout = {
  tracks,
  crossings,
  equipment,
  tight: ['sawLead', 'saw', 'mine', 'mineLead', 'works', 'coal'],
};
