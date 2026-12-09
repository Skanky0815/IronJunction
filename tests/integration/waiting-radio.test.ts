import { describe, expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { createWorld } from '../../src/simulation/world';
import {
  blockingTrain,
  tickWaitingRadio,
} from '../../src/simulation/waiting-radio';
import { voiceText } from '../../src/shared/voice-lines';
import { validateSave } from '../../src/persistence/save';
import { t3BeforeA } from '../helpers/west-entry';

function standing() {
  const s = createWorld();
  const c = t3BeforeA(s);
  c.journey = { edgeId: 'g2', distance: 400 };
  c.speed = 0;
  const wagons = s.consists.find((x) => x.vehicleIds.includes('wagen-01'))!;
  return { s, c, wagons };
}

function seconds(s: GameState, n: number) {
  for (let i = 0; i < n * 20; i++) {
    s.time += 0.05;
    tickWaitingRadio(s, 0.05);
  }
}

const calls = (s: GameState) =>
  s.events.filter((e) => e.radio?.line?.id === 'waiting-for-train');

describe('Lokführer meldet den blockierenden Zug', () => {
  it('nennt den Zug im Fahrweg genau einmal je Wartefall', () => {
    const { s, wagons } = standing();
    wagons.train = { category: 'Dg', number: 402 };
    seconds(s, 5);
    expect(calls(s)).toHaveLength(1);
    const [call] = calls(s);
    expect(call.radio).toMatchObject({
      role: 'driver',
      speaker: 'otto-krueger',
    });
    expect(voiceText(call.radio!.line, 'otto-krueger', 'falkenried')).toBe(
      'Hier Otto auf der T 3. Ick warte noch auf den Dg 402. Der muss erst raus.',
    );
    const loaded = structuredClone(s);
    seconds(loaded, 5);
    expect(calls(loaded)).toHaveLength(1);
  });

  it('speichert den Wartefall und weist einen unbekannten Verursacher ab', () => {
    const { s, c, wagons } = standing();
    c.waitingFor = wagons.id;
    expect(validateSave(structuredClone(s)).consists[0].waitingFor).toBe(
      wagons.id,
    );
    c.waitingFor = 'gibt-es-nicht';
    expect(() => validateSave(structuredClone(s))).toThrow('Wartegrund');
  });

  it('erfindet keinen Zug, wenn der Verursacher keine Kennung hat', () => {
    const { s, c } = standing();
    expect(blockingTrain(s, c)).toBeNull();
    seconds(s, 5);
    expect(calls(s)).toHaveLength(0);
  });

  it('meldet sich ohne Fahrauftrag oder während der Fahrt nicht', () => {
    const { s, c, wagons } = standing();
    wagons.train = { category: 'Dg', number: 402 };
    c.speed = 3;
    seconds(s, 3);
    delete c.journey;
    c.speed = 0;
    seconds(s, 3);
    expect(calls(s)).toHaveLength(0);
  });

  it('meldet erneut erst bei einem anderen Verursacher', () => {
    const { s, wagons } = standing();
    wagons.train = { category: 'Dg', number: 402 };
    seconds(s, 3);
    wagons.train = undefined;
    seconds(s, 3);
    wagons.train = { category: 'Dg', number: 404 };
    seconds(s, 3);
    expect(calls(s)).toHaveLength(2);
  });
});
