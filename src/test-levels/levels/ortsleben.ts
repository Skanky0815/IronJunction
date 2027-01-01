import { levels as samples } from './hoerprobe-bw';
import { tick } from '../../simulation/engine';
import { startStation } from '../../simulation/district';
import type { TestLevel } from '../kit';

const scenes = [
  ['fuhrwerk', 'falkenried', 'Pferdefuhrwerk'],
  ['fuhrwerk-markt', 'falkenried', 'Fuhrwerk · Südviertel'],
  ['fuhrwerk-hafen', 'westhafen', 'Fuhrwerk · Westhafen'],
  ['hofarbeit', 'kleinwalde', 'Hofarbeit'],
  ['hafenweg', 'westhafen', 'Hafenstraße'],
] as const;
export function levels(): TestLevel[] {
  const depot = samples().filter(
    (l) => !l.id.endsWith('drehscheibe') && !l.id.endsWith('werkstatt'),
  );
  return [
    ...depot.map((l) => ({
      id: l.id.replace('hoerprobe-', 'leben-'),
      title: { name: 'Bahnbetriebswerk', kind: l.title.kind },
      build() {
        const s = l.build();
        s.paused = false;
        return s;
      },
    })),
    ...scenes.map(([name, station, kind]) => ({
      id: 'leben-' + name,
      title: { name: 'Ortsleben', kind },
      build() {
        const s = startStation(station, false);
        s.time = 36000 + (name.startsWith('fuhrwerk') ? 18 : 0);
        s.paused = false;
        s.speed = 1;
        for (let i = 0; i < 20; i++) tick(s);
        s.paused = name.startsWith('fuhrwerk');
        s.events.length = 0;
        return s;
      },
    })),
  ];
}
