import type { Network, Portal } from '../shared/types';
import { portalIssues } from './portals';
import { lineIssues } from './world-lines';
import { networkLevel } from '../levels/catalog';
import { connectionFor } from './world-portals';
import { NEIGHBOURS } from '../levels/network/rail-network';

function validLink(network: Network, p: Portal) {
  const c = connectionFor(network, p);
  if (
    !c ||
    p.position.edgeId !== c.edge ||
    p.position.direction !== c.direction
  )
    return false;
  const { meters, sections } = c.segment;
  const neighbour = NEIGHBOURS[c.neighbour];
  if (
    !neighbour ||
    !Number.isInteger(neighbour.tracks) ||
    neighbour.tracks < 1 ||
    !Number.isFinite(neighbour.dwell) ||
    neighbour.dwell < 0
  )
    return false;
  return (
    Number.isFinite(meters) &&
    meters > 0 &&
    Number.isInteger(sections) &&
    sections > 0
  );
}
export function checkStationLinks(network: Network) {
  const issues = [
    ...lineIssues(network),
    ...portalIssues(
      network,
      network.lines.map((l) => l.id),
    ),
  ];
  for (const p of network.portals) {
    if (!validLink(network, p))
      issues.push('Unbekannter Streckenanschluss ' + p.id);
  }
  for (const c of networkLevel(network)?.links.connections ?? []) {
    if (!network.portals.some((p) => p.id === c.line.id))
      issues.push('Fehlender Streckenanschluss ' + c.line.id);
  }
  if (issues.length) throw Error(issues.join('; '));
}
