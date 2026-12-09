import { wagonTypeLevel } from '../kit-wagon-layout';
import type { TestLevel } from '../kit';

const base = wagonTypeLevel({
  key: 'rundholz',
  name: 'Rundholz',
  classes: ['omk', 'smlru', 'smlpr', 'hh'],
  locomotive: 'T 3',
  cargo: ['Rundholz'],
});

export const level: TestLevel = {
  ...base,
  id: 'rundholz-vergleich',
  title: { name: 'Rundholz', kind: 'Omk, Rungenwagen und Langholz beladen' },
};
