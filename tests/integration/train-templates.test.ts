import { describe, expect, it } from 'vitest';
import type { GameState, ServiceFormation } from '../../src/shared/types';
import { createGame } from '../../src/simulation/fixed-timetable';
import { applyCommand, tick } from '../../src/simulation/engine';
import { validateSave } from '../../src/persistence/save';
import {
  formationIssues,
  formationLength,
  platformLength,
  wagonClassByKey,
} from '../../src/simulation/service-formation';
import { locomotiveClass } from '../../src/simulation/locomotive-classes';
import { dueNow } from '../helpers/line-arrival';

const REBUILT: ServiceFormation = {
  name: 'P nachgebaut',
  locomotive: 'Preußische T 11',
  wagons: ['pw3', 'c3', 'b3', 'c3', 'd3'],
};

const train = (s: GameState) =>
  s.consists.find((c) => c.id === s.passenger!.consistId)!;
const models = (s: GameState) =>
  train(s).vehicleIds.map((id) => s.vehicles[id].model);
const wanted = (f: ServiceFormation) => [
  locomotiveClass(f.locomotive)!.model,
  ...f.wagons.map((key) => wagonClassByKey(key)!.model),
];

function startNextRun(s: GameState) {
  for (let i = 0; i < 20 * 7200 && s.passenger!.phase !== 'scheduled'; i++)
    tick(s);
  dueNow(s, 'passenger');
  for (let i = 0; i < 20 * 3600 && s.passenger!.phase === 'scheduled'; i++)
    tick(s);
  expect(s.passenger!.phase).not.toBe('scheduled');
}

function game() {
  const s = createGame();
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  return s;
}

const lastMessage = (s: GameState) => s.events.at(-1)?.message ?? '';

function assign(s: GameState, formation: ServiceFormation | null) {
  applyCommand(s, {
    type: 'assignTrainFormation',
    service: 'passenger',
    formation,
  });
}

describe('Zugvorlagen für Fahrplanleistungen (#163)', () => {
  it('fährt mit dem Schweriner Gepäckwagen und beiden Wagenklassen', () => {
    const s = game();
    const f = {
      name: 'Schwerin',
      locomotive: 'Preußische T 11',
      wagons: ['mffepw3', 'mffec3', 'mffed3i'],
    };
    expect(formationIssues(s, 'passenger', f)).toEqual([]);
    assign(s, f);
    startNextRun(s);
    expect(models(s)).toEqual(wanted(f));
    const cars = train(s)
      .vehicleIds.slice(1)
      .map((id) => s.vehicles[id]);
    expect(cars.map((c) => c.number)).toEqual(['P 860', '486', '508']);
    expect(cars.map((c) => c.administration)).toEqual(
      Array(3).fill('mecklenburg'),
    );
    expect(validateSave(structuredClone(s))).toEqual(s);
  });
  it('setzt die Abteilwagen von 1891 im planmäßigen Personenzug ein', () => {
    const s = game();
    const f: ServiceFormation = {
      name: 'Preußischer Personenzug',
      locomotive: 'Preußische T 11',
      wagons: ['prPwi99', 'prAB91', 'prBC91Car', 'prC91'],
    };
    expect(formationIssues(s, 'passenger', f)).toEqual([]);
    assign(s, f);
    startNextRun(s);
    expect(models(s)).toEqual(wanted(f));
    expect(validateSave(structuredClone(s))).toEqual(s);
  });

  it('lässt den Personenzug ohne Vorlage in der Standardreihung fahren', () => {
    const s = game();
    const before = models(s);
    startNextRun(s);
    expect(models(s)).toEqual(before);
    expect(s.passenger!.formation).toBeUndefined();
  });

  it('startet den nächsten Umlauf in genau der Wagenreihung der Vorlage', () => {
    const s = game();
    expect(models(s)).not.toEqual(wanted(REBUILT));
    assign(s, REBUILT);
    expect(models(s)).not.toEqual(wanted(REBUILT));
    expect(validateSave(structuredClone(s))).toEqual(s);
    startNextRun(s);
    expect(models(s)).toEqual(wanted(REBUILT));
    expect(s.passenger!.formation).toEqual(REBUILT);
    expect(s.passenger!.nextFormation).toBeUndefined();
    expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
    for (let i = 0; i < 20 * 600; i++) tick(s);
    expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
  });

  it('bildet einen fahrenden Zug nicht rückwirkend um', () => {
    const s = game();
    startNextRun(s);
    const running = models(s);
    assign(s, REBUILT);
    for (let i = 0; i < 20 * 60; i++) tick(s);
    expect(s.passenger!.phase).not.toBe('scheduled');
    expect(models(s)).toEqual(running);
    expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
    startNextRun(s);
    expect(models(s)).toEqual(wanted(REBUILT));
  });

  it('kehrt auf Wunsch im nächsten Umlauf zur Standardreihung zurück', () => {
    const s = game();
    const standard = models(s);
    assign(s, REBUILT);
    startNextRun(s);
    assign(s, null);
    expect(s.passenger!.nextFormation).toBe('standard');
    startNextRun(s);
    expect(models(s)).toEqual(standard);
    expect(s.passenger!.formation).toBeUndefined();
  });

  it('weist ungeeignete Vorlagen und nicht unterstützte Leistungen mit Grund ab', () => {
    const s = game();
    const reason = (f: Partial<ServiceFormation>) =>
      formationIssues(s, 'passenger', { ...REBUILT, ...f })[0];
    expect(reason({ wagons: ['c3', 'pw3'] })).toContain('Gepäckwagen');
    expect(reason({ wagons: ['pw3', 'g'] })).toContain('keine Reisenden');
    expect(reason({ wagons: ['pw3'] })).toContain('Personenwagen');
    expect(reason({ locomotive: 'Preußische G 8.1' })).toContain(
      'nicht zugelassen',
    );
    expect(reason({ wagons: ['pw3', 'xyz'] })).toContain('Unbekannte');
    expect(reason({ name: ' ' })).toBe('Name fehlt.');
    const long = { wagons: ['pw3', ...Array(20).fill('cc')] };
    expect(formationLength({ ...REBUILT, ...long })!).toBeGreaterThan(
      platformLength(s.network),
    );
    expect(reason(long)).toContain('Bahnsteig');
    expect(formationIssues(s, 'express', REBUILT)[0]).toContain(
      'noch nicht unterstützt',
    );
    expect(formationIssues(s, 'passenger', REBUILT)).toEqual([]);
    assign(s, { ...REBUILT, wagons: ['c3', 'pw3'] });
    expect(lastMessage(s)).toContain('Gepäckwagen');
    applyCommand(s, {
      type: 'assignTrainFormation',
      service: 'express',
      formation: REBUILT,
    });
    expect(lastMessage(s)).toContain('nur dem Personenzug');
    expect(s.passenger!.nextFormation).toBeUndefined();
  });

  it('weist manipulierte Vorlagen im Spielstand ab', () => {
    const s = game();
    assign(s, REBUILT);
    const broken = JSON.parse(JSON.stringify(s)) as GameState;
    broken.passenger!.nextFormation = { ...REBUILT, wagons: ['g'] };
    expect(() => validateSave(broken)).toThrow(/Zugvorlage/);
    startNextRun(s);
    const swapped = JSON.parse(JSON.stringify(s)) as GameState;
    swapped.passenger!.formation = {
      ...REBUILT,
      wagons: ['pw3', 'd3', 'b3', 'c3', 'c3'],
    };
    expect(() => validateSave(swapped)).toThrow(/Zugvorlage|Fahrzeug/);
  });
});

it('keeps mail separate from passengers in a saved service formation', () => {
  const s = game();
  const f = { ...REBUILT, wagons: ['pw3', 'post', 'post4u', 'c4u'] };
  expect(
    formationIssues(s, 'passenger', { ...f, wagons: f.wagons.slice(0, 3) }),
  ).toContain('Mindestens einen Personenwagen mit Reisenden einreihen.');
  assign(s, f);
  startNextRun(s);
  expect(models(s)).toEqual(wanted(f));
  expect(
    train(s)
      .vehicleIds.slice(2)
      .map((id) => s.vehicles[id].cargo),
  ).toEqual(['Post', 'Post', 'Reisende']);
  expect(validateSave(structuredClone(s))).toEqual(s);
});
