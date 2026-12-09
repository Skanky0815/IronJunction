import { delivered, siding, SIDING } from '../kit-vehicles-b';
import { falkenriedFleet, levelState, parked } from '../kit';
import type { TestLevel } from '../kit';

const SML = 'Sml (Ru) · Rungenwagen';

function build() {
  const s = levelState(siding(300), [falkenriedFleet()['lok-01']], []);
  const ids = delivered(s, [SML, SML, SML]);
  ids.forEach((id, i) => {
    s.vehicles[id].facing = i === 1 ? -1 : 1;
  });
  s.consists = [parked('c1', ['lok-01', ...ids], SIDING, 190, 'Bereit')];
  return s;
}

export const level: TestLevel = {
  id: 'e2e-sml',
  title: { name: 'Testebene', kind: 'T 3 mit drei Sml' },
  build,
};
