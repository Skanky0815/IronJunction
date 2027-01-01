import { bulkTransfer } from '../../src/rendering/bulk-transfer';
import { describe, expect, it } from 'vitest';
import { levels } from '../../src/test-levels/levels/umschlag';
import { transferPreview } from '../../src/test-levels/transfer-preview';
import { cargoDoorStates } from '../../src/simulation/cargo-doors';
import { transferParts } from '../../src/rendering/freight-transfer';

function scene(name: string, t: number) {
  const s = levels()
    .find((l) => l.id === 'umschlag-' + name)!
    .build();
  const preview = transferPreview({ ...s, time: s.time + 28 + t });
  const v = preview.vehicles['umschlag-probe'];
  const door = cargoDoorStates(preview).get(v.id);
  return { v, o: preview.orders[0], door, face: v.facing, rail: 0.5 };
}

describe('Baustoffumschlag', () => {
  it('legt die Kalkrutsche nur an die offene Tür', () => {
    const task = scene('kalk', 8);
    expect(transferParts(task, 8).map((p) => p.id)).toContain(
      'heavy:lime-chute',
    );
    const closed = transferParts({ ...task, door: undefined }, 8).map(
      (p) => p.id,
    );
    expect(closed).toContain('heavy:lime-bin');
    expect(closed).not.toContain('heavy:lime-chute');
  });
  it.each(['schotter', 'kalkstein-gedreht'])(
    'fährt %s zur Box und kippt dort aus',
    (name) => {
      const at = (t: number) => transferParts(scene(name, t), t);
      const cart = (t: number) =>
        at(t).find((p) => p.id === 'gravel-life:barrow')!.position.x;
      expect(at(5).map((p) => p.id)).toContain('heavy:cartload');
      expect(cart(16.5)).toBeLessThan(cart(5));
      expect(at(16.5).map((p) => p.id)).toContain('heavy:pour');
      expect(
        transferParts({ ...scene(name, 16.5), still: true }, 16.5).map(
          (p) => p.id,
        ),
      ).not.toContain('heavy:pour');
      expect(at(24).map((p) => p.id)).not.toContain('heavy:cartload');
    },
  );
  it('zeigt den Einweiser am Schienenstapel', () => {
    expect(
      transferParts(scene('schienen', 8), 8).some((p) =>
        p.id.startsWith('signal:'),
      ),
    ).toBe(true);
  });
});

it('fördert Branntkalk nur bei laufender Verladung', () => {
  const height = (t: number, active: boolean) =>
    bulkTransfer('quicklime', t, 0.5, 0.4, active).find(
      (part) => part.id === 'lime-bucket:0',
    )!.position.z;
  expect(height(2, true)).toBeGreaterThan(height(1, true));
  expect(height(2, false)).toBe(height(1, false));
});
