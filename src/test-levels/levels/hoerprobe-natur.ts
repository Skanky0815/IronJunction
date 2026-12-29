import { level as westhafen } from './westhafen-personenbahnhof';
import { startStation } from '../../simulation/district';
import { natureScenes } from '../nature-scenes';
import type { TestLevel } from '../kit';

export function levels(): TestLevel[] {
  return natureScenes.map(({ id, kind, hour, view }) => ({
    id,
    title: { name: 'Hörprobe', kind },
    build: () => {
      const state = ['dampfer', 'geschaefte', 'schmiede'].includes(view)
        ? westhafen.build()
        : startStation(
            view === 'schulhof' ? 'falkenried' : 'kleinwalde',
            false,
          );
      state.paused = true;
      state.time = hour * 3600;
      state.speed = 1;
      return state;
    },
  }));
}
