import { vehiclePoses } from '../../src/simulation/track';
import { cabEars } from '../../src/ui/sound/sound-ears';
import { industrySounds } from '../../src/ui/sound/industry-hearing';
import { describe, expect, it } from 'vitest';
import { levels } from '../../src/test-levels/levels/umschlag';
import { transferPreview } from '../../src/test-levels/transfer-preview';
import { cargoDoorStates } from '../../src/simulation/cargo-doors';
import { transferParts } from '../../src/rendering/freight-transfer';
import { plateTransfer } from '../../src/rendering/plate-transfer';

describe('Ladeprobe', () => {
  it.each(levels())(
    '$id wechselt die Richtung nur in der Vorschau',
    ({ build }) => {
      const s = build(),
        v = s.vehicles['umschlag-probe'];
      const preview = transferPreview(s);
      const o = preview.orders[0];
      expect(o.operation).toBe('load');
      expect(s.orders).toHaveLength(0);
      expect(preview.vehicles[v.id].load).toBeLessThan(v.load);
      expect(
        transferPreview({ ...s, time: s.time + 32 }).orders[0].operation,
      ).toBe('unload');
      const door = cargoDoorStates(preview).get(v.id);
      const task = { v, o, door, face: v.facing, rail: 0.5 };
      const parts = transferParts(task, 4);
      expect(parts.length).toBeGreaterThan(0);
      if (o.commodity === 'Vieh' || o.commodity === 'Pferde') {
        expect(transferParts({ ...task, waiting: true }, 4)).toEqual([]);
        expect(transferParts({ ...task, door: undefined }, 4)).toEqual([]);
      }
      if (o.commodity === 'Gebrannter Kalk') {
        expect(parts.some((p) => p.id === 'stream')).toBe(true);
        for (const paused of [
          { ...task, waiting: true },
          { ...task, door: undefined },
        ]) {
          expect(transferParts(paused, 4).some((p) => p.id === 'stream')).toBe(
            false,
          );
        }
      }
      s.consists[0].speed = 1;
      expect(transferPreview(s)).toBe(s);
    },
  );
  it('bewegt die Weißblechpakete in beiden Richtungen durch die Tür', () => {
    const at = (t: number, loading: boolean) =>
      plateTransfer(t, loading, 1.82)
        .filter((p) => p.id.startsWith('sheets:bundle'))
        .map((p) => p.position.y);
    expect(at(0, true)).toEqual(at(1, false));
    expect(at(1, true)).toEqual(at(0, false));
    expect(at(1, true).every((y) => Math.abs(y) < 1)).toBe(true);
    expect(at(0, true).every((y) => y > 2)).toBe(true);
  });
});

it.each([
  ['vieh', 'sheep'],
  ['rinder', 'cow'],
])('lässt %s beim Be- und Entladen mit Pausen rufen', (levelName, voice) => {
  const s = levels()
    .find((level) => level.id === 'umschlag-' + levelName)!
    .build();
  const poses = vehiclePoses(s);
  const ears = cabEars(poses[0], 0);
  const calls = () =>
    industrySounds(s, ears, poses, null).filter(
      (sound) => sound.name === voice,
    );
  expect(calls()).toHaveLength(1);
  s.time += 6;
  expect(calls()).toHaveLength(0);
  s.time += 6;
  expect(calls()).toHaveLength(1);
  s.time += 20;
  expect(calls()).toHaveLength(1);
  s.paused = true;
  expect(calls()).toHaveLength(0);
});

it.each(['petroleum', 'teer'])(
  'unterbricht Pumpe und Ton bei fehlendem Anschluss für %s',
  (name) => {
    const state = levels()
      .find((l) => l.id === 'umschlag-' + name)!
      .build();
    const s = transferPreview(state);
    const o = s.orders[0],
      v = s.vehicles[o.vehicleId];
    const task = {
      v,
      o,
      face: v.facing,
      rail: 0.5,
      door: cargoDoorStates(s).get(v.id),
    };
    expect(
      transferParts(task, 8).some((p) => p.id === 'tank-transfer:gauge'),
    ).toBe(true);
    expect(transferParts({ ...task, waiting: true }, 8)).toEqual([]);
    expect(transferParts({ ...task, door: undefined }, 8)).toEqual([]);
    const poses = vehiclePoses(state),
      ears = cabEars(poses[0], 0);
    const pumping = () =>
      industrySounds(state, ears, poses, null).some(
        (sound) => sound.name === 'winch',
      );
    expect(pumping()).toBe(true);
    state.consists[0].speed = 1;
    expect(pumping()).toBe(false);
  },
);

it.each(['schotter', 'kalkstein'])(
  'fördert %s nur bei laufender Beladung',
  (name) => {
    const s = transferPreview(
      levels()
        .find((l) => l.id === 'umschlag-' + name)!
        .build(),
    );
    const o = s.orders[0],
      v = s.vehicles[o.vehicleId];
    const at = (t: number, waiting = false) =>
      transferParts({ v, o, face: v.facing, rail: 0.5, waiting }, t).find(
        (p) => p.id === 'belt-load:0',
      );
    expect(at(3)!.position.z).toBeGreaterThan(at(2)!.position.z);
    expect(at(3, true)).toBeUndefined();
  },
);
