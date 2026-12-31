import { axlesOf } from '../../src/ui/sound/rolling-axles';
import { shunterAnchor } from '../../src/rendering/shunter-anchors';
import { flatWagonAnchors } from '../../src/rendering/flat-wagon-model';
import { bay310Styles } from '../../src/shared/flat-wagon-variants';
import { flatPlates } from '../../src/rendering/goods-wagon-plates';
import { levels as saxonLevels } from '../../src/test-levels/levels/sax15';
import { expect, it } from 'vitest';
import { consistLength } from '../../src/simulation/track';
import { storeState } from '../../src/simulation/economy-state';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { applyCommand } from '../../src/simulation/engine';
import { offerFor } from '../../src/simulation/procurement';
import { wagonClasses, cargoSpec } from '../../src/simulation/wagon-classes';
import {
  brakeEquipment,
  freightBrakeReport,
} from '../../src/simulation/freight-brakes';
import { trainBrakemen } from '../../src/simulation/train-brakemen';
import { validateSave } from '../../src/persistence/save';
import { vehicleBrakemanParts } from '../../src/rendering/vehicle-brakeman';
import { isFlatWagonVehicle } from '../../src/rendering/flat-wagon-vehicle';
it.each([
  'sax15',
  'sax15grau',
  'saxRm12',
  'saxRm18',
  'bay349',
  'bay351',
  'bay356',
])('limits %s to approved timber loads', (key) => {
  const wagon = wagonClasses.find((c) => c.key === key)!;
  expect(wagon.goods?.map((g) => g.commodity).sort()).toEqual([
    'Rundholz',
    'Schnittholz',
  ]);
  expect(wagon.loads).toEqual(['Rundholz', 'Schnittholz']);
});

it.each([
  ['bay349', 11.424, 7.3, 4000, false],
  ['bay351', 12.2, 9.9, 5400, true],
  ['bay356', 12.2, 10.3, 5700, true],
  ['bay358', 11.224, 8.1, 4500, false],
  ['smlpr', 11.5, 9.5, 5200, false],
  ['smlprcab', 12.2, 10.3, 5700, true],
  ['sax15', 12, 10.3, 5700, true],
  ['sax15grau', 12, 10.3, 5700, true],
  ['saxRm12', 12, 10.3, 5700, true],
  ['saxRm18', 12, 10.3, 5700, true],
  ['sml', 14.4, 9.5, 5200, false],
] as const)(
  'purchases, delivers and saves %s with correct brake equipment',
  (key, length, weight, price, brakeCab) => {
    const s = loadingWorld(),
      model = wagonClasses.find((c) => c.key === key)!.model;
    expect(offerFor(model)).toMatchObject({ price, kind: 'wagon' });
    applyCommand(s, { type: 'buyVehicle', model });
    expect(s.purchases).toHaveLength(1);
    applyCommand(s, { type: 'requestFreight' });
    const v = s.vehicles['kauf-1'];
    expect(v).toMatchObject({
      model,
      length,
      weight,
      capacity: 15,
      brakeCab,
      purchaseCost: price,
    });
    expect(isFlatWagonVehicle(v)).toBe(true);
    expect(brakeEquipment(v).handWeight).toBe(brakeCab ? 10 : 0);
    expect(cargoSpec(model, 'Schnittholz')).toMatchObject({
      amount: 14,
      duration: 150,
    });
    expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
    if (!brakeCab) return;
    const c = s.consists.find((c) => c.vehicleIds.includes(v.id))!;
    c.movementMode = 'train';
    c.offstage = undefined;
    s.freight!.brakemen.push(v.id);
    expect(trainBrakemen(s, c).some((m) => m.vehicleId === v.id)).toBe(true);
    expect(
      vehicleBrakemanParts(v, 1).some(
        (p) => p.id === 'personnel:brakeman:head',
      ),
    ).toBe(true);
  },
);

it('dispatches all three variants in safe demand-driven timber transfers', () => {
  const s = loadingWorld();
  s.consists = s.consists.filter((c) => c.vehicleIds.includes('lok-01'));
  s.economy.transports = [
    {
      id: 'timber',
      demandId: 'timber',
      from: 'saw',
      to: 'lindenau',
      commodity: 'Schnittholz',
      amount: 140,
      assigned: 0,
      loaded: 0,
      delivered: 0,
      createdAt: s.time,
      cancelled: false,
      status: 'open',
      closedAt: null,
    },
  ];
  storeState(s, 'saw', 'Schnittholz')!.amount = 140;
  const classes = new Set<string>();
  for (let seed = 1; seed <= 30; seed++) {
    const world = structuredClone(s);
    world.seed = seed;
    applyCommand(world, { type: 'requestFreight' });
    const freight = world.freight!;
    expect(freight).not.toBeNull();
    const consist = world.consists.find((c) => c.id === freight.consistId)!;
    expect(consistLength(world, consist)).toBeLessThanOrEqual(200);
    expect(
      freightBrakeReport(consist.vehicleIds.map((id) => world.vehicles[id]))
        .safe,
    ).toBe(true);
    for (const wagon of freight.wagons) classes.add(wagon.classKey);
  }
  for (const key of ['smlpr', 'smlprcab', 'sml'])
    expect(classes.has(key)).toBe(true);
});

it('mans the rear Saxon brake cab on the I TV train', () => {
  const state = saxonLevels()[0].build();
  const train = state.consists[0];
  expect(train.target).not.toBeNull();
  expect(trainBrakemen(state, train).map((m) => m.vehicleId)).toContain(
    'sax15-2',
  );
});

it.each([
  ...bay310Styles,
  { key: 'sax416', variant: 'sax416' },
  { key: 'sax416cab', variant: 'sax416-cab' },
  { key: 'sax322', variant: 'sax322' },
  { key: 'sax316', variant: 'sax316' },
  { key: 'sax316gm98', variant: 'sax316gm98' },
  { key: 'sax316gm00', variant: 'sax316gm00' },
  { key: 'sax316gm', variant: 'sax316gm' },
  { key: 'sax322cab', variant: 'sax322-cab' },
  { key: 'sax316cab', variant: 'sax316-cab' },
  { key: 'sax316gmcab', variant: 'sax316gm-cab' },
  { key: 'sax349', variant: 'sax349' },
  { key: 'sax484', variant: 'sax484' },
  { key: 'sax349cab', variant: 'sax349-cab' },
  { key: 'sax484cab', variant: 'sax484-cab' },
  { key: 'sax447', variant: 'sax447' },
  { key: 'sax447cab', variant: 'sax447-cab' },
  { key: 'seg', variant: 'seg' },
  { key: 'segcab', variant: 'seg-cab' },
  { key: 'bay309', variant: 'bay309' },
  { key: 'bay309cab', variant: 'bay309-cab' },
  { key: 'bay313', variant: 'bay313' },
  { key: 'bay313cab', variant: 'bay313-cab' },
  { key: 'bay351', variant: 'bay351' },
  { key: 'bay356', variant: 'bay356' },
  { key: 'bay349', variant: 'bay349' },
  { key: 'bay358', variant: 'bay358' },
] as const)('delivers $key with individual numbers', ({ key, variant }) => {
  const s = loadingWorld(),
    model = wagonClasses.find((c) => c.key === key)!.model;
  for (let i = 0; i < 2; i++) applyCommand(s, { type: 'buyVehicle', model });
  applyCommand(s, { type: 'requestFreight' });
  const cars = [s.vehicles['kauf-1'], s.vehicles['kauf-2']];
  expect(cars[0].number).not.toEqual(cars[1].number);
  if (key === 'sax316gm98' || key === 'sax316gm00') {
    expect(cars[0].number).toBe(key === 'sax316gm98' ? '14483' : '18133');
    expect(offerFor(model)?.suppliers).toEqual(['sachsen']);
    for (const v of cars) {
      expect(axlesOf(v)).toEqual([-2.25, 2.25]);
      for (const end of [-1, 1] as const) {
        expect(shunterAnchor(v, end)?.x).toBeCloseTo(
          flatWagonAnchors(variant)['shunter:' + end].x,
        );
        expect(vehicleBrakemanParts(v, end)).toHaveLength(0);
      }
    }
  }
  for (const v of cars) {
    expect(v).toMatchObject({
      model,
      capacity:
        key.startsWith('sax447') ||
        key.startsWith('sax322') ||
        key.startsWith('sax349') ||
        key.startsWith('sax484') ||
        key.startsWith('seg') ||
        key.startsWith('bay313')
          ? 10
          : key.startsWith('bay310') || key.startsWith('bay309')
            ? 12.5
            : 15,
      brakeCab:
        key === 'sax416cab' ||
        key === 'sax322cab' ||
        key === 'sax316cab' ||
        key === 'sax316gmcab' ||
        key === 'segcab' ||
        key === 'bay309cab' ||
        key === 'bay313cab' ||
        key === 'bay351' ||
        key === 'bay356',
    });
    expect(brakeEquipment(v).handWeight).toBe(
      key === 'sax447cab' ||
        key === 'sax349cab' ||
        key === 'sax484cab' ||
        key === 'segcab' ||
        key === 'bay309cab' ||
        key === 'bay313cab'
        ? 8
        : key === 'sax416cab' ||
            key === 'sax322cab' ||
            key === 'sax316cab' ||
            key === 'sax316gmcab' ||
            key === 'bay351' ||
            key === 'bay356'
          ? 10
          : 0,
    );
    expect(
      flatPlates(variant, v.administration, v.number).flatMap(
        (p) => p.caption?.lines ?? [],
      ),
    ).toContain(v.number.replace(/^(?:Oc?|SmlRu|Sml|R)\s+/, ''));
  }
  expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
});

it.each([
  ['bay313', 3300],
  ['bay313cab', 3900],
] as const)('bietet %s nur in Bayern für 10 t Kohle an', (key, price) => {
  const c = wagonClasses.find((w) => w.key === key)!;
  expect(offerFor(c.model)).toMatchObject({
    kind: 'wagon',
    price,
    suppliers: ['bayern'],
  });
  expect(c.goods).toEqual([{ commodity: 'Kohle', amount: 10, duration: 100 }]);
});

it.each([
  ['bay309', 3400],
  ['bay309cab', 4000],
] as const)('verkauft %s bei Bayern für Kohle und Schotter', (key, price) => {
  const c = wagonClasses.find((w) => w.key === key)!;
  expect(offerFor(c.model)).toMatchObject({
    kind: 'wagon',
    price,
    suppliers: ['bayern'],
  });
  expect(c.goods).toEqual([
    { commodity: 'Schotter', amount: 12.5, duration: 75 },
    { commodity: 'Kohle', amount: 12.5, duration: 125 },
  ]);
});

it.each([
  ['saxRm12', 'sax15-rm12', 47072],
  ['saxRm18', 'sax15-rm18', 56298],
] as const)(
  'liefert %s mit eigener Nummer, Achssound und Rangiererplätzen',
  (key, variant, first) => {
    const s = loadingWorld(),
      model = wagonClasses.find((w) => w.key === key)!.model;
    expect(offerFor(model)?.suppliers).toEqual(['sachsen']);
    for (let i = 0; i < 2; i++) applyCommand(s, { type: 'buyVehicle', model });
    applyCommand(s, { type: 'requestFreight' });
    for (let i = 0; i < 2; i++) {
      const v = s.vehicles['kauf-' + (i + 1)];
      expect(v.number).toBe('Rm ' + (first + i));
      expect(
        flatPlates(variant, v.administration, v.number).flatMap(
          (p) => p.caption?.lines ?? [],
        ),
      ).toContain(v.number);
      expect(axlesOf(v)).toEqual([-3, 3]);
      for (const end of [-1, 1] as const)
        expect(shunterAnchor(v, end)).toEqual(
          flatWagonAnchors(variant)['shunter:' + end],
        );
    }
  },
);
