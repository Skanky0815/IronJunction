import type { LevelData } from '../catalog';
export const menu = {
  preview: 'kleinwalde.webp',
  order: 0,
  tutorial: { id: 'albrecht', label: 'Tutorial starten' },
  startLabel: 'Freie Übung starten',
  title: 'Kleinwalde · Endbahnhof',
  description:
    'Setze die Zuglok um und stelle die Güterwagen an den Ladeplätzen zu. Im Tutorial begleitet dich Albrecht von Hagen von der Einfahrt bis zur Abfahrt.',
  region: 'preussen',
  connections: 'Laderampe, Ladestraße, Holzplatz',
  complexity: 'Niedrig',
} satisfies LevelData['menu'];
