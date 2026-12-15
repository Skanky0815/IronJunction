import { expect, it } from 'vitest';
import { validateSave } from '../../src/persistence/save';
import { applyCommand } from '../../src/simulation/engine';
import { offerFor } from '../../src/simulation/procurement';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { pwgViolation } from '../../src/simulation/transfer-formation-rules';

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
