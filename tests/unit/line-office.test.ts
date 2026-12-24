import { expect, it } from 'vitest';
import type { LineRequest, LinkedTrain } from '../../src/shared/linked-types';
import type { Vehicle } from '../../src/shared/types';
import {
  handleRequest,
  holderOf,
  lineOffice,
} from '../../src/linked/line-office';

const train = (...ids: string[]): LinkedTrain => ({
  train: { number: 1, category: 'Üb' },
  vehicles: ids.map((id) => ({ id }) as Vehicle),
  cargo: [],
  seconds: 1,
});
const offer = (id: string, from: string, to: string, vehicle: string) =>
  ({ type: 'offer', id, station: from, to, train: train(vehicle) }) as const;
const act = (type: 'accept' | 'enter', id: string, station: string) =>
  ({ type, id, station }) as const;
const depart = (id: string, station: string, vehicle: string) =>
  ({ type: 'depart', id, station, train: train(vehicle) }) as const;

function run(...requests: LineRequest[]) {
  const office = lineOffice();
  return { office, verdicts: requests.map((r) => handleRequest(office, r).ok) };
}

it('nimmt jede Meldung genau einmal wirksam entgegen', () => {
  const steps = [
    offer('a-1', 'a', 'b', 'a/lok'),
    act('accept', 'a-1', 'b'),
    depart('a-1', 'a', 'a/lok'),
  ];
  const { office, verdicts } = run(...steps.flatMap((r) => [r, r]), ...steps);
  expect(verdicts.every(Boolean)).toBe(true);
  expect(office.transfers).toHaveLength(1);
  expect(office.revision).toBe(3);
  expect(holderOf(office, 'a/lok')).toBe('line:a-1');
});

it('gibt die eingleisige Strecke nur einem von zwei Gegenzügen', () => {
  const { office, verdicts } = run(
    offer('a-1', 'a', 'b', 'a/lok'),
    offer('b-1', 'b', 'a', 'b/lok'),
    act('accept', 'a-1', 'b'),
    act('accept', 'b-1', 'a'),
  );
  expect(verdicts).toEqual([true, true, true, false]);
  expect(office.transfers.map((t) => t.phase)).toEqual(['accepted', 'offered']);
});

it('weist fremde Fahrzeuge, falsche Bahnhöfe und zu frühe Einfahrt ab', () => {
  const { office, verdicts } = run(
    offer('a-1', 'a', 'b', 'b/lok'),
    offer('a-2', 'a', 'b', 'a/lok'),
    act('accept', 'a-2', 'a'),
    act('accept', 'a-2', 'b'),
    depart('a-2', 'a', 'a/lok'),
    act('enter', 'a-2', 'b'),
  );
  expect(verdicts).toEqual([false, true, false, true, true, false]);
  office.tick = office.transfers[0].arrivesAt!;
  expect(handleRequest(office, act('enter', 'a-2', 'b')).ok).toBe(true);
  expect(holderOf(office, 'a/lok')).toBe('b');
  expect(handleRequest(office, offer('a-3', 'a', 'b', 'a/lok')).ok).toBe(false);
});
