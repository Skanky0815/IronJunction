import { createWorld } from '../../src/simulation/world';
import { describe, expect, it } from 'vitest';
import {
  cargoActionTitle,
  parksForCargo,
} from '../../src/simulation/cargo-labels';
import { stepTitle } from '../../src/ui/shunting/shunting-options';

const { network } = createWorld();

describe('Abstelltexte an Ladestellen', () => {
  it('names parking instead of a start at self-working sidings', () => {
    expect(cargoActionTitle('load', 'saw', network)).toBe(
      'Zum Beladen abstellen',
    );
    expect(cargoActionTitle('unload', 'sawLogs', network)).toBe(
      'Zum Entladen abstellen',
    );
    expect(cargoActionTitle('unload', 'goodsShed', network)).toBe(
      'Zum Entladen abstellen',
    );
    expect(cargoActionTitle('unload', 'coal', network)).toBe(
      'Zum Entladen abstellen',
    );
  });

  it('keeps the locomotive loading at the quarry', () => {
    expect(parksForCargo('mine', network)).toBe(false);
    expect(cargoActionTitle('load', 'mine', network)).toBe('Beladen');
    expect(
      stepTitle(
        {
          kind: 'load',
          site: 'mine',
          orderIds: [],
          label: 'Schotter',
        },
        network,
      ),
    ).toBe('Beladen Schotter');
    expect(
      stepTitle(
        {
          kind: 'unload',
          site: 'saw',
          orderIds: [],
          label: '3 Wagen',
        },
        network,
      ),
    ).toBe('Zum Entladen abstellen 3 Wagen');
  });
});
