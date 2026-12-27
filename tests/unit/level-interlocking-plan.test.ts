import { doubleSignals } from '../../src/simulation/signal-hp';
import { routeCatalog } from '../../src/simulation/detected-routes';
import { switchLabel, switchPosition } from '../../src/shared/switch-labels';
import { expect, it } from 'vitest';
import { stationKeys } from '../../src/levels/catalog';
import { interlockings, switches } from '../../src/levels/interlocking-kit';
import { at, build, signal } from '../../src/levels/signal-kit';
import { validateNetwork } from '../../src/persistence/save-shape';
import { signalPose } from '../../src/rendering/signal-placement';
import { startStation } from '../../src/simulation/district';
import { applyInterlockingPlan } from '../../src/simulation/interlocking-plan';
import {
  slotMain,
  stationForSignal,
} from '../../src/simulation/interlocking-system';
import { levelNetwork, straight } from '../../src/simulation/network-kit';

function example(y = 0) {
  const a = { x: 0, y },
    b = { x: 180, y };
  const n = levelNetwork({ a, b }, [
    {
      id: 'bogen',
      name: 'Durchfahrt',
      from: 'a',
      to: 'b',
      segments: straight(a, b),
    },
  ]);
  n.interlockings = interlockings([
    ['Nord', 'Nord', 0, 0, []],
    ['Süd', 'Süd', 0, 10, []],
  ]);
  n.signals = build([
    [
      'Zw',
      'Gruppenausfahrt',
      'semaphore',
      at('bogen', 120, 1),
      'Nord',
      { groupEdges: ['bogen'] },
    ],
    ['G', 'Gruppe', 'ground', at('bogen', 70, 1), 'Nord'],
    ['R', 'Gegenrichtung', 'ground', at('bogen', 80, -1), 'Nord'],
    ['F', 'Fremdes Stellwerk', 'ground', at('bogen', 95, 1), 'Süd'],
    ['H', 'Hauptsignal', 'semaphore', at('bogen', 110, 1), 'Nord'],
    [
      'S',
      'Abhängig',
      'ground',
      at('bogen', 105, 1),
      'Nord',
      { trainControlledBy: 'H' },
    ],
    [
      'V',
      'Vorsignal',
      'distant',
      at('bogen', 2, 1),
      'Nord',
      { distantFor: 'H' },
    ],
  ]);
  return n;
}

it('wendet Gruppenzuordnung und direkte Abhängigkeit auch bei neuen Kennungen gleich an', () => {
  const n = example();
  applyInterlockingPlan(n);
  const grounds = n.signals.filter((s) => s.kind === 'ground');
  expect(grounds.map((s) => [s.id, s.form, slotMain(n, s)?.id])).toEqual([
    ['G', 'mast', 'Zw'],
    ['R', 'low', undefined],
    ['F', 'low', undefined],
    ['S', 'mast', 'H'],
  ]);
  expect(stationForSignal(n, 'V')?.mainSignalId).toBe('H');
  expect(stationForSignal(n, 'S')?.mainSignalId).toBe('H');
  expect(stationForSignal(n, 'G')?.mainSignalId).toBe('Zw');
});

it('trennt gleiche Signal- und Gleiskennungen auf gleich langen Strecken', () => {
  const a = example(),
    b = example(35);
  expect(
    signalPose(b, b.signals[1]).ground.y - signalPose(a, a.signals[1]).ground.y,
  ).toBeCloseTo(35);
});

it('verwirft widersprüchliche Stellwerksdaten', () => {
  const n = example();
  n.signals.push(
    signal('XX', 'Gruppe', 'semaphore', at('bogen', 130, 1), 'Nord', {
      groupEdges: ['bogen'],
    }),
  );
  expect(() => applyInterlockingPlan(n)).toThrow('Mehrdeutige Gruppenausfahrt');
  n.signals.pop();
  n.signals[5].trainControlledBy = 'unbekannt';
  expect(() => applyInterlockingPlan(n)).toThrow('Hauptsignalzuordnung');
  n.signals[5].trainControlledBy = 'H';
  n.signals[6].distantFor = 'unbekannt';
  expect(() => applyInterlockingPlan(n)).toThrow('Vorsignal');
});

it('leitet Handweichen und die Grundstellung aus den örtlichen Daten ab', () => {
  const n = example();
  n.interlockings[0].switchIds.push('fern');
  n.switches = switches(
    [
      ['fern', 'a', 'stamm', ['links', 'rechts'], 'rechts'],
      ['ort', 'b', 'zufahrt', ['oben', 'unten']],
    ],
    n.interlockings,
  );
  expect(n.switches[0].hand).toBeUndefined();
  expect(n.switches[0].active).toBe('rechts');
  expect(n.switches[1].hand).toBe(true);
  expect(n.switches[1].active).toBe('oben');
  n.interlockings[1].switchIds.push('fern');
  expect(() => applyInterlockingPlan(n)).toThrow('mehrfach zugeordnete Weiche');
});

it.each(stationKeys)(
  'erhält in %s die Signalabhängigkeiten und prüft gespeicherte Zuordnungen unabhängig von der Feldreihenfolge',
  (id) => {
    const base = startStation(id);
    const s = structuredClone(base);
    const ctx = { s, base, knownVehicles: base.vehicles };
    for (const sig of s.network.signals.filter((sig) => sig.kind === 'ground'))
      expect(sig.form).toBe(slotMain(s.network, sig) ? 'mast' : 'low');
    const first = s.network.signals[0];
    s.network.signals[0] = {
      ...Object.fromEntries(Object.entries(first).reverse()),
      enabled: !first.enabled,
    } as typeof first;
    expect(() => validateNetwork(ctx)).not.toThrow();
    s.network.signals[0].interlockingId = 'anderes Stellwerk';
    expect(() => validateNetwork(ctx)).toThrow();
    s.network.signals[0] = { ...first };
    Reflect.deleteProperty(s.network.signals[0], 'interlockingId');
    expect(() => validateNetwork(ctx)).toThrow();
  },
);

it('behält Kleinwaldes anfängliche Freigabe nur für die Einfahrt', () => {
  const n = startStation('kleinwalde').network;
  expect(n.signals.filter((s) => s.enabled).map((s) => s.id)).toEqual(['A']);
});

it.each(stationKeys)(
  'zeigt in %s bei Stellwerksweichen den geraden Strang als Plus und den Abzweig als Minus',
  (id) => {
    const state = startStation(id);
    for (const sw of state.network.switches.filter((sw) => !sw.hand)) {
      const label = switchLabel(state.network, sw.id);
      expect(switchPosition(state, sw.id, sw.branches[0]), label).toBe('+');
      expect(switchPosition(state, sw.id, sw.branches[1]), label).toBe('−');
    }
  },
);

it.each([
  ['falkenried', 'Fw', ['A']],
  ['falkenried', 'Fo', ['N']],
  ['lindenau', 'Lf', ['C']],
  ['kleinwalde', 'Kwf', []],
  ['rosenburg', 'Rf', []],
] as const)(
  'leitet Doppelhebel in %s aus den Fahrstraßen von %s ab',
  (id, box, expected) => {
    const { network } = startStation(id);
    expect([...doubleSignals(network, routeCatalog(network, box))]).toEqual(
      expected,
    );
  },
);
