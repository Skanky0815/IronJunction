import { level as halt } from './hoerprobe-bahnsteig';
import { PASSENGER_DWELL } from '../../simulation/passenger';
import { postalStop } from './post-bahnsteig';
import type { TestLevel } from '../kit';

export function levels(): TestLevel[] {
  return ['bahnpost', 'reisende'].map((name) => ({
    id: name === 'bahnpost' ? 'e2e-betrieb-bahnpost' : 'betrieb-reisende',
    title: {
      name: 'Falkenried',
      kind:
        name === 'bahnpost' ? 'Bahnpost und Gepäck' : 'Einsteigende Reisende',
    },
    build() {
      const s = halt.build();
      if (name === 'bahnpost') postalStop(s);
      s.passenger!.dwellRemaining = PASSENGER_DWELL - 12;
      s.paused = false;
      s.speed = 1;
      return s;
    },
  }));
}
