import { describe, expect, it } from 'vitest';
import {
  cargoActionTitle,
  parksForCargo,
} from '../../src/simulation/cargo-labels';
import { stepTitle } from '../../src/ui/shunting/shunting-options';

describe('Abstelltexte an Ladestellen', () => {
  it('names parking instead of a start at self-working sidings', () => {
    expect(cargoActionTitle('load', 'saw')).toBe('Zum Beladen abstellen');
    expect(cargoActionTitle('unload', 'sawLogs')).toBe(
      'Zum Entladen abstellen',
    );
    expect(cargoActionTitle('unload', 'goodsShed')).toBe(
      'Zum Entladen abstellen',
    );
    expect(cargoActionTitle('unload', 'coal')).toBe('Zum Entladen abstellen');
  });

  it('keeps the locomotive loading at the quarry', () => {
    expect(parksForCargo('mine')).toBe(false);
    expect(cargoActionTitle('load', 'mine')).toBe('Beladen');
    expect(
      stepTitle({
        kind: 'load',
        site: 'mine',
        orderIds: [],
        label: 'Schotter',
      }),
    ).toBe('Beladen Schotter');
    expect(
      stepTitle({
        kind: 'unload',
        site: 'saw',
        orderIds: [],
        label: '3 Wagen',
      }),
    ).toBe('Zum Entladen abstellen 3 Wagen');
  });
});
