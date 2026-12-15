import { applyCommand, tick } from '../../simulation/engine';
import { uncouplingTimes } from '../../simulation/shunter-uncoupling';
import type { TestLevel } from '../kit';
import { personnelState } from '../kit-vehicles-b';

export const level: TestLevel = {
  id: 'e2e-rangierer-aufstehen',
  title: {
    name: 'Testebene',
    kind: 'Rangierer richtet sich nach dem Ankuppeln auf',
  },
  build() {
    const s = personnelState('halt');
    applyCommand(s, { type: 'split', consistId: 'c1', after: 1 }, true);
    const c = s.consists.find((x) => x.vehicleIds.includes('lok-01'))!;
    applyCommand(s, { type: 'couple', consistId: c.id });
    const until = uncouplingTimes(c.uncoupling!).out + 0.4;
    s.paused = false;
    for (let i = 0; i < until * 20; i++) tick(s);
    s.paused = true;
    return s;
  },
};
