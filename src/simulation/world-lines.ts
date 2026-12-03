import type { Network, TrackLine } from '../shared/types';

export function buildLines(): TrackLine[] {
  return [
    {
      id: 'east',
      name: 'Strecke Lindenau',
      interlockingId: 'Ai',
      homeSignal: 'N',
      edges: ['east', 'approachEast'],
    },
    {
      id: 'west',
      name: 'Strecke Westhafen',
      interlockingId: 'Bw',
      homeSignal: 'V',
      edges: ['lead'],
    },
  ];
}

export function lineIssues(network: Network) {
  const issues: string[] = [];
  for (const line of network.lines) {
    if (!network.signals.some((sig) => sig.id === line.homeSignal))
      issues.push(`Strecke ${line.id}: Einfahrsignal fehlt.`);
    if (!network.interlockings.some((box) => box.id === line.interlockingId))
      issues.push(`Strecke ${line.id}: Stellwerk fehlt.`);
    if (!line.edges.length || line.edges.some((id) => !network.edges[id]))
      issues.push(`Strecke ${line.id}: unbekanntes Gleis.`);
  }
  return issues;
}
