import { expect, it } from 'vitest';
import { validateSave } from '../../src/persistence/save';
import { applyCommand } from '../../src/simulation/engine';
import { offerFor } from '../../src/simulation/procurement';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { pwgViolation } from '../../src/simulation/transfer-formation-rules';
import { BAY243 } from '../../src/shared/bay243';
import { brakeEquipment } from '../../src/simulation/freight-brakes';
import { bay243Plates } from '../../src/rendering/bay243';

it('liefert einen gekauften Pwg als leeren Begleitwagen für eigene Übergaben', () => {
  const s = loadingWorld(),
    model = 'Pwg · Packwagen für Güterzüge';
  const balance = s.ledger.balance;
  expect(offerFor(model)).toMatchObject({
    kind: 'wagon',
    price: 5900,
    upkeep: 2,
    suppliers: ['preussen'],
  });
  applyCommand(s, { type: 'buyVehicle', model, administration: 'preussen' });
  expect(s.ledger.balance).toBe(balance - 5900);
  expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
  applyCommand(s, { type: 'requestFreight' });
  expect(s.consists.find((c) => c.id === 'uebergabe')!.vehicleIds).toContain(
    'kauf-1',
  );
  const pwg = s.vehicles['kauf-1'];
  expect(pwg).toMatchObject({
    model,
    kind: 'wagon',
    length: 8.5,
    load: 0,
    orderId: null,
    operatingCost: 2,
  });
  expect(pwgViolation([s.vehicles['lok-01'], pwg])).toEqual([]);
  expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
});
it('liefert zwei bayerische Pg mit eigenen Nummern und erhält ihre Zugbegleitfunktion beim Laden', () => {
  const s = loadingWorld(),
    model = BAY243.model;
  expect(offerFor(model)).toMatchObject({
    suppliers: ['bayern'],
    kind: 'wagon',
  });
  for (let i = 0; i < 2; i++)
    applyCommand(s, { type: 'buyVehicle', model, administration: 'bayern' });
  applyCommand(s, { type: 'requestFreight' });
  const saved = validateSave(JSON.parse(JSON.stringify(s)));
  const cars = saved.purchases.map((p) => saved.vehicles[p.id]);
  expect(cars.map((v) => v.number)).toEqual(['16 962', '16 963']);
  for (const v of cars) {
    expect(v).toMatchObject({
      model,
      administration: 'bayern',
      length: 8.424,
      load: 0,
      orderId: null,
    });
    expect(
      bay243Plates(v.number).some((p) => p.caption?.lines.includes(v.number)),
    ).toBe(true);
    expect(pwgViolation([saved.vehicles['lok-01'], v])).toEqual([]);
    expect(brakeEquipment(v).handWeight).toBe(10);
  }
});
