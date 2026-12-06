import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import {
  CLEAR_GAP,
  clearBeyondSignal,
} from '../../src/simulation/station-stops';

describe('Freifahren hinter dem maßgebenden Rangiersignal', () => {
  const { network } = createWorld();
  const spw = network.signals.find((s) => s.id === 'SpW')!.position;

  it('stellt einen kurzen Verband ganz hinter SpW, ohne festen Haltepunkt', () => {
    const stop = clearBeyondSignal(network, 'SpW', 18);
    expect(stop).toMatchObject({ edgeId: 'west', beyondLimit: false });
    expect(stop.distance).toBeCloseTo(spw.distance - 18 - CLEAR_GAP, 9);
  });

  it('läuft bei langen Verbänden auf die Strecke weiter und endet spätestens am Rangierhalt', () => {
    const fits = clearBeyondSignal(network, 'SpW', spw.distance + 70);
    expect(fits).toMatchObject({ edgeId: 'lead', beyondLimit: false });
    expect(fits.distance).toBeCloseTo(70 + CLEAR_GAP, 9);
    const tooLong = clearBeyondSignal(network, 'SpW', spw.distance + 120);
    expect(tooLong).toMatchObject({ edgeId: 'lead', beyondLimit: true });
  });
});
