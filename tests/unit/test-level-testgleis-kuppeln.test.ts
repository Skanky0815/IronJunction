import { settleShunter } from '../helpers/uncouple';
import { describe, expect, it } from 'vitest';
import { level } from '../../src/test-levels/levels/e2e-testgleis-kuppeln';
import { applyCommand } from '../../src/simulation/engine';
import { vehiclePoses } from '../../src/simulation/track';

describe('Testgleis Kuppeln', () => {
  it('starts paused with the T3 stopped on track 2 in front of the wagons', () => {
    const s = level.build();
    expect(s.paused).toBe(true);
    const t3 = s.consists.find((c) => c.id === 't3')!;
    expect(t3.speed).toBe(0);
    expect(t3.target).toBeNull();
    const pose = vehiclePoses(s).find((p) => p.id === 'lok-01')!;
    expect(pose.edgeId).toBe('gleis2');
  });

  it('couples the T3 to all three wagons', () => {
    const s = level.build();
    applyCommand(s, { type: 'couple', consistId: 't3' });
    settleShunter(s);
    const t3 = s.consists.find((c) => c.vehicleIds.includes('lok-01'))!;
    expect(t3.vehicleIds).toHaveLength(4);
    expect(s.consists).toHaveLength(1);
  });
});
