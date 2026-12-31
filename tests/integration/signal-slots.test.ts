import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { locate } from '../../src/simulation/track';
import { routeCatalog } from '../../src/simulation/detected-routes';
import { interlockingConfiguration } from '../../src/simulation/interlocking-system';
import { signalAspect, signalHasRoute } from '../../src/simulation/signalling';
import { validateSave } from '../../src/persistence/save';
import { yard } from '../helpers/yard';
import { t3BeforeA } from '../helpers/west-entry';
import type { GameState } from '../../src/shared/types';

const sig = (s: GameState, id: string) =>
  s.network.signals.find((x) => x.id === id)!;
const pull = (s: GameState, signalId: string, enabled = true) =>
  applyCommand(s, { type: 'signal', signalId, enabled });
const lastMessage = (s: GameState) => s.events.at(-1)?.message ?? '';

function until(s: GameState, done: () => boolean, limit = 20000) {
  for (let i = 0; i < limit && !done(); i++) tick(s);
  expect(done()).toBe(true);
}

it('stellt die Einfahrt A ohne Gleissperrsignal und führt SpW als eigenes Rangiersignal', () => {
  const s = createWorld();
  t3BeforeA(s);
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'A' });
  pull(s, 'A');
  expect(signalAspect(s, 'A')).toBe('proceed');
  expect(sig(s, 'SpW').trainControlledBy).toBeUndefined();
  pull(s, 'A', false);
  expect(signalAspect(s, 'A')).toBe('halt');
  expect(validateSave(s)).toEqual(s);
});

it('fährt eine Zugfahrt über A nach Gl2 ohne Halt vor SpW', () => {
  const s = createWorld(),
    c = t3BeforeA(s);
  pull(s, 'SpW', false);
  expect(sig(s, 'SpW').enabled).toBe(false);
  applyCommand(s, { type: 'movementMode', consistId: c.id, mode: 'train' });
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'A' });
  pull(s, 'A');
  applyCommand(s, {
    type: 'driveTo',
    consistId: c.id,
    edgeId: 'g1',
    distance: 300,
  });
  until(s, () => !c.journey);
  expect(locate(s.network, c.path, c.head)).toMatchObject({
    edgeId: 'g1',
    distance: 300,
  });
  expect(s.events.some((e) => e.message.includes('vor Signal Fw · Hs W'))).toBe(
    false,
  );
});

it('verlangt an der Gruppenausfahrt P das Gleissperrsignal des abfahrenden Gleises', () => {
  const s = createWorld(),
    c = s.consists[0];
  yard(s, 'g2');
  c.movementMode = 'train';
  c.path = [{ edgeId: 'g2', direction: 1 }];
  c.head = 450;
  s.consists[1].path = [{ edgeId: 'g3', direction: 1 }];
  s.consists[1].head = 110;
  s.consists[2].path = [{ edgeId: 'g3', direction: 1 }];
  s.consists[2].head = 235;
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'Sp3o' });
  expect(sig(s, 'P').enabled).toBe(false);
  expect(signalHasRoute(s, 'P')).toBe(true);
  expect(signalHasRoute(s, 'Sp4o')).toBe(false);
  pull(s, 'P');
  expect(lastMessage(s)).toContain(
    'Erst Gleissperrsignal Fo · Hs P 3 auf Fahrt',
  );
  pull(s, 'Sp3o');
  pull(s, 'P');
  expect(signalAspect(s, 'P')).toBe('proceed');
  pull(s, 'Sp3o', false);
  expect(lastMessage(s)).toContain('Durch Hauptsignal P verschlossen');
  applyCommand(s, {
    type: 'driveTo',
    consistId: c.id,
    edgeId: 'de',
    distance: 140,
  });
  until(s, () => !c.journey);
  expect(locate(s.network, c.path, c.head)).toMatchObject({
    edgeId: 'de',
    distance: 140,
  });
  expect(validateSave(s)).toEqual(s);
});

it('führt je Fahrweg einen Schalter und lässt reine Rangierziele getrennt', () => {
  const s = createWorld();
  const label = (box: string) =>
    routeCatalog(s.network, box).map(
      (r) =>
        `${r.signalId}${r.partnerSignalId ? `/${r.partnerSignalId}` : ''}>${r.endSignalId ?? r.edgeId}`,
    );
  expect(label('Fw')).toEqual(
    expect.arrayContaining([
      'A>g1',
      'A>g4',
      'SpW>g1',
      'Q2/Sp2w>Bkw2',
      'Sp3w/Q>lead',
      'Sp5w/Q>lead',
    ]),
  );
  expect(label('Fw').some((l) => /^(V|Q)>|^A\//.test(l))).toBe(false);
  expect(label('Fo')).toEqual(
    expect.arrayContaining(['N>g1', 'SpO>g1', 'P2/Sp2o>Bk2', 'Sp3o/P>east']),
  );
});

it('ordnet Hebel und Fahrstraßenschalter jedes Stellwerks von West nach Ost', () => {
  const s = createWorld();
  expect(
    interlockingConfiguration(s.network, 'Fw')!.signals.map((x) => x.id),
  ).toEqual([
    'A',
    'SpW',
    'SpD',
    'Q',
    'Q1',
    'Q2',
    'Sp1w',
    'Sp2w',
    'Sp5w',
    'Sp4w',
    'Sp3w',
    'Va',
  ]);
  const starts = routeCatalog(s.network, 'Fw').map((r) => r.signalId);
  expect(starts.indexOf('A')).toBeLessThan(starts.indexOf('Q2'));
});
