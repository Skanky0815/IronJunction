import { applyCommand } from '../../simulation/engine';
import type { TestLevel } from '../kit';
import { personnelState } from '../kit-vehicles-b';

export const level: TestLevel = {
  id: 'hoerprobe-kuppeln',
  title: { name: 'Hörprobe', kind: 'Pufferstoß und Schraubenkupplung' },
  build() {
    const s = personnelState('halt');
    applyCommand(s, { type: 'split', consistId: 'c1', after: 1 }, true);
    const wagon = s.consists.find((c) => c.id === 'c1')!;
    wagon.head += 6;
    const locomotiveId = 'lok-01';
    applyCommand(s, {
      type: 'planShunting',
      locomotiveId,
      steps: [
        {
          kind: 'couple',
          wagonIds: [...wagon.vehicleIds],
          label: 'Wagen ankuppeln',
        },
      ],
    });
    applyCommand(s, { type: 'startShunting', locomotiveId });
    s.speed = 1;
    s.paused = true;
    return s;
  },
};
