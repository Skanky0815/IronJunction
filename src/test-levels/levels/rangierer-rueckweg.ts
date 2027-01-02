import { applyCommand, tick, FIXED_DT } from '../../simulation/engine';
import { uncouplingTimes } from '../../simulation/shunter-uncoupling';
import { falkenriedFleet, levelState, parked, type TestLevel } from '../kit';
import { delivered, SIDING, siding } from '../kit-vehicles-b';

export const level: TestLevel = {
  id: 'e2e-rangierer-rueckweg',
  title: {
    name: 'Testebene',
    kind: 'Rangierer nach dem Kuppeln von vier und zehn Wagen',
  },
  build() {
    const loco = falkenriedFleet()['lok-01'];
    const s = levelState(siding(360), [loco], []);
    const wagons = delivered(s, Array(14).fill('Om · Offener Verbandswagen'));
    const c = parked('c1', [loco.id, ...wagons], SIDING, 245, 'Bereit');
    s.consists = [c];
    applyCommand(s, { type: 'split', consistId: c.id, after: 5 }, true);
    applyCommand(s, { type: 'couple', consistId: c.id, at: 'rear' });
    const until = uncouplingTimes(c.uncoupling!).out + 8;
    s.paused = false;
    for (let i = 0; i < until / FIXED_DT; i++) tick(s);
    s.paused = true;
    return s;
  },
};
