import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { MAX_VISITING_TRAIN_LENGTH } from '../../src/simulation/traffic';
import {
  CLEAR_GAP,
  clearBeyondSignal,
} from '../../src/simulation/station-stops';

describe('Freifahren hinter dem maßgebenden Rangiersignal', () => {
  const { network } = createWorld();
  const spw = network.signals.find((s) => s.id === 'SpW')!.position;

  it('lässt den längsten Gastzug hinter SpW freifahren, ohne den Rangierhalt zu überfahren', () => {
    const stop = clearBeyondSignal(network, 'SpW', MAX_VISITING_TRAIN_LENGTH);
    expect(stop.beyondLimit).toBe(false);
  });

  it('stellt einen kurzen Verband ganz hinter SpW, ohne festen Haltepunkt', () => {
    const stop = clearBeyondSignal(network, 'SpW', 18);
    expect(stop).toMatchObject({ edgeId: 'west', beyondLimit: false });
    expect(stop.distance).toBeCloseTo(spw.distance - 18 - CLEAR_GAP, 9);
  });

  it('läuft bei langen Verbänden auf die Strecke weiter und endet spätestens am Rangierhalt', () => {
    const fits = clearBeyondSignal(network, 'SpW', spw.distance + 40);
    expect(fits).toMatchObject({ edgeId: 'lead', beyondLimit: false });
    expect(fits.distance).toBeCloseTo(40 + CLEAR_GAP, 9);
    const tooLong = clearBeyondSignal(network, 'SpW', spw.distance + 120);
    expect(tooLong).toMatchObject({ edgeId: 'lead', beyondLimit: true });
  });
});
