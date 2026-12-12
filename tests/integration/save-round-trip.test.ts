import { describe, expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { createWorld } from '../../src/simulation/world';
import { applyCommand } from '../../src/simulation/engine';
import { signalAspect } from '../../src/simulation/signalling';
import { validateSave } from '../../src/persistence/save';

const reload = (s: GameState) => validateSave(JSON.parse(JSON.stringify(s)));

function clearSp2o(s: GameState) {
  applyCommand(s, { type: 'switch', switchId: 'W13' });
  applyCommand(s, {
    type: 'lockDetectedRoute',
    signalId: 'Sp2o',
    expectedEdgeId: 'sawLead',
  });
  applyCommand(s, { type: 'signal', signalId: 'Sp2o', enabled: true });
}

describe('Spielstand-Rundreise', () => {
  it('stellt Geschwindigkeit, Pause, Weichenlage, Fahrstraße und Signalbilder wieder her', () => {
    const s = createWorld();
    applyCommand(s, { type: 'speed', speed: 4 });
    applyCommand(s, { type: 'pause' });
    clearSp2o(s);
    expect(signalAspect(s, 'Sp2o')).toBe('proceed');
    const loaded = reload(s);
    expect(loaded).toEqual(s);
    expect(loaded.speed).toBe(4);
    expect(loaded.paused).toBe(true);
    expect(loaded.preparedRoutes.map((r) => [r.signalId, r.edgeId])).toEqual([
      ['Sp2o', 'sawLead'],
    ]);
    for (const signal of s.network.signals)
      expect(signalAspect(loaded, signal.id)).toBe(signalAspect(s, signal.id));
    expect(signalAspect(loaded, 'Sp2o')).toBe('proceed');
    for (const id of ['A', 'N', 'Vn', 'SpS'])
      expect(signalAspect(loaded, id)).toBe('halt');
  });

  it('behält Fahrzeugbestand, Verbände und Haltetafeln', () => {
    const s = createWorld();
    const loaded = reload(s);
    expect(Object.keys(loaded.vehicles).sort()).toEqual(
      Object.keys(s.vehicles).sort(),
    );
    expect(loaded.consists.map((c) => c.vehicleIds)).toEqual(
      s.consists.map((c) => c.vehicleIds),
    );
    expect(loaded.network.stopMarkers.filter((m) => m.board)).toEqual(
      s.network.stopMarkers.filter((m) => m.board),
    );
  });
});
