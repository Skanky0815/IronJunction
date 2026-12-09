import { applyCommand, tick } from '../../simulation/engine';
import { t3BeforeWaterCrane } from '../kit-facilities';
import type { TestLevel } from '../kit';

function build() {
  const s = t3BeforeWaterCrane(),
    c = s.consists[0];
  applyCommand(s, {
    type: 'driveToWaterCrane',
    vehicleId: 'lok-01',
    craneId: 'depot',
  });
  for (let i = 0; i < 50000 && (c.journey || c.target !== null); i++) tick(s);
  if (c.journey || c.target !== null) throw Error('Wasserkran nicht erreicht.');
  delete c.service;
  s.vehicles['lok-01'].water = 1500;
  return s;
}

export const level: TestLevel = {
  id: 'e2e-bw-wasserkran-am-kran',
  title: { name: 'Testebene', kind: 'T 3 am Bw-Wasserkran' },
  build,
};
