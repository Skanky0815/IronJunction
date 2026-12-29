import { startStation } from '../../simulation/district';
import type { TestLevel } from '../kit';

export const level: TestLevel = {
  id: 'hoerprobe-buero',
  title: { name: 'Hörprobe', kind: 'Bahnhofsbüro und Stellwerk' },
  build: () => startStation('falkenried', false),
};
