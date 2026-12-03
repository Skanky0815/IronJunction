import type { Definition } from './asset-lab-catalogue';
type Kind = NonNullable<Definition['object']>['type'];
const signalRows = [
  ['semaphore1', 'Hauptsignal · Entwurf · einflügelig'],
  ['semaphore2', 'Hauptsignal · Entwurf · zweiflügelig'],
  ['ground', 'Gleissperrsignal'],
  ['groundLow', 'Formsperrsignal · Zwerg'],
  ['groundMast', 'Formsperrsignal · Mast'],
  ['distant', 'Vorsignal'],
];
const markerRows = [
  ['stop', 'Haltetafel'],
  ['shuntLimit', 'Rangierhalttafel'],
  ['bufferStop', 'Prellbock mit Haltscheibe'],
];
const treeRows = [
  ['oak', 'Eiche'],
  ['linden', 'Linde'],
  ['spruce', 'Fichte'],
];
const forestRows = [
  ['mixed', 'Mischwald'],
  ['deciduous', 'Laubwald'],
  ['spruce', 'Fichtenwald'],
  ['edge', 'Waldrand'],
];
function rows(
  prefix: string,
  type: Kind,
  items: string[][],
  category: 'track' | 'nature' = 'track',
): Record<string, Definition> {
  return Object.fromEntries(
    items.map(([variant, label]) => [
      `${prefix}:${variant}`,
      {
        label: `${category === 'track' ? 'Gleis' : 'Natur'} · ${label}`,
        prefix: 'A',
        category,
        object: { type, variant },
      },
    ]),
  );
}
export function objectCatalogue(): Record<string, Definition> {
  return {
    ...rows('signal', 'signal', signalRows),
    ...rows('marker', 'marker', markerRows),
    ...rows('track', 'track', [
      ['straight', 'Gerade 20 m'],
      ['curve', 'Bogen R 200 m'],
    ]),
    ...rows(
      'turnout',
      'turnout',
      ['W01', 'W02', 'W03', 'W04', 'W05', 'W06', 'W07', 'W08', 'W09'].map(
        (id) => [id, `Weiche ${id}`],
      ),
    ),
    ...rows('lantern', 'switch', [
      ['left', 'Weichenlaterne links'],
      ['right', 'Weichenlaterne rechts'],
    ]),
    ...rows('tree', 'tree', treeRows, 'nature'),
    ...rows(
      'tree',
      'tree',
      treeRows.map(([id, label]) => [`${id}-top`, `${label} · Draufsicht`]),
      'nature',
    ),
    ...rows('forest', 'forest', forestRows, 'nature'),
  };
}
