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
