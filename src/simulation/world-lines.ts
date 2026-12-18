import type { Network, TrackLine } from '../shared/types';

export function buildLines(): TrackLine[] {
  return [
    {
      id: 'east',
      name: 'Strecke Lindenau',
      freightBraking: { speedKmh: 30, gradientPermille: 0 },
      interlockingId: 'Fo',
      homeSignal: 'N',
      edges: ['east', 'approachEast'],
    },
    {
      id: 'west',
      name: 'Strecke Westhafen',
      freightBraking: { speedKmh: 30, gradientPermille: 0 },
      interlockingId: 'Fw',
      homeSignal: 'A',
      edges: ['lead'],
    },
  ];
}

export function lineIssues(network: Network) {
  const issues: string[] = [];
  for (const line of network.lines) {
    const home = line.homeSignal ?? (line.running === 'outbound' ? null : '');
    if (home !== null && !network.signals.some((sig) => sig.id === home))
      issues.push(`Strecke ${line.id}: Einfahrsignal fehlt.`);
    if (!network.interlockings.some((box) => box.id === line.interlockingId))
      issues.push(`Strecke ${line.id}: Stellwerk fehlt.`);
    if (
      line.freightBraking &&
      (!Number.isFinite(line.freightBraking.speedKmh) ||
        line.freightBraking.speedKmh <= 0 ||
        !Number.isFinite(line.freightBraking.gradientPermille) ||
        line.freightBraking.gradientPermille < 0)
    )
      issues.push(`Strecke ${line.id}: ungültige Bremsanforderungen.`);
    if (!line.edges.length || line.edges.some((id) => !network.edges[id]))
      issues.push(`Strecke ${line.id}: unbekanntes Gleis.`);
  }
  return issues;
}
