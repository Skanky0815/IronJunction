import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import {
  signalStations,
  interlockingConfiguration,
  stationForSignal,
  stationGroundSignals,
} from '../../src/simulation/interlocking-system';
import { applyCommand, tick } from '../../src/simulation/engine';
import { routeCatalog } from '../../src/simulation/detected-routes';
import { signalHasRoute, signalAspect } from '../../src/simulation/signalling';
import { validateSave } from '../../src/persistence/save';

it('konfiguriert Fw, Fo, Ai und Bw vollständig mit beliebig vielen zugeordneten Stellteilen und dauerhaftem Fahrstraßenkatalog', () => {
  const s = createWorld();
  const switchIds: string[] = [],
    signalIds: string[] = [];
  for (const id of ['Fw', 'Fo', 'Ai', 'Bw']) {
    const config = interlockingConfiguration(s.network, id)!;
    expect(config.box.id).toBe(id);
    expect(config.switches.length).toBeGreaterThan(0);
    expect(config.signals.length).toBeGreaterThan(0);
    expect(routeCatalog(s.network, id).length).toBeGreaterThan(0);
    switchIds.push(...config.switches.map((sw) => sw.id));
    signalIds.push(...config.signals.map((sig) => sig.id));
  }
  expect([...switchIds].sort()).toEqual(
    s.network.switches.map((sw) => sw.id).sort(),
  );
  expect([...signalIds].sort()).toEqual(
    s.network.signals.map((sig) => sig.id).sort(),
  );
  expect(new Set(signalIds).size).toBe(signalIds.length);
  expect(
    signalStations(s.network)
      .flatMap((site) => [
        ...(site.mainSignalId ? [site.mainSignalId] : []),
        ...site.shuntSignalIds,
      ])
      .sort(),
  ).toEqual(signalIds.sort());
});
it('verknüpft A/SpW und F/SpO ausdrücklich statt über räumliche Nähe und hält fremde Signale unabhängig', () => {
  const s = createWorld();
  expect(stationForSignal(s.network, 'SpW')?.mainSignalId).toBe('A');
  expect(stationGroundSignals(s.network, 'F').map((sig) => sig.id)).toEqual([
    'SpO',
  ]);
  expect(stationGroundSignals(s.network, 'P')).toEqual([]);
  s.network.signals.find((sig) => sig.id === 'SpW')!.position.distance -= 10;
  expect(stationGroundSignals(s.network, 'A').map((sig) => sig.id)).toEqual([
    'SpW',
  ]);
});
it('bereitet auch das östliche kombinierte Signal F/SpO auf dieselbe Weise für Rangierfreigaben vor', () => {
  const s = createWorld();
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'F' });
  expect(s.preparedRoutes[0].edgeId).toBe('g1');
  expect(signalHasRoute(s, 'SpO')).toBe(true);
  expect(signalAspect(s, 'SpO')).toBe('halt');
  applyCommand(s, { type: 'signal', signalId: 'SpO', enabled: true });
  expect(signalAspect(s, 'SpO')).toBe('proceed');
  expect(signalAspect(s, 'F')).toBe('halt');
  tick(s);
  expect(validateSave(s)).toEqual(s);
});
