import { expect, it } from 'vitest';
import { levelData } from '../../src/levels/catalog';
import { stationKeys } from '../../src/shared/district';
import { startStation } from '../../src/simulation/district';
import { scheduledConsist } from '../../src/simulation/service-stock';
import { arrivingFormation } from '../../src/simulation/through-formation';
import {
  throughPlan,
  throughWagonIds,
} from '../../src/simulation/through-fleet';
import {
  lineFor,
  serviceEngine,
  THROUGH_SERVICES,
} from '../../src/simulation/train-services';
import { validateSave } from '../../src/persistence/save';

it.each(stationKeys)(
  'verwendet nur die örtlichen Durchgangsgarnituren in %s',
  (id) => {
    const s = startStation(id);
    const local = levelData(id).stock.through;
    for (const service of THROUGH_SERVICES) {
      const plan = local[service];
      if (!plan) {
        expect(() => throughPlan(s, service)).toThrow(/Keine Zugbildung/);
        continue;
      }
      const c = s.consists.find((c) => c.id === lineFor(s, service).consistId);
      expect(c?.vehicleIds.slice(1)).toEqual(throughWagonIds(plan));
      expect(throughPlan(s, service)).toEqual(plan);
    }
    expect(validateSave(structuredClone(s)).consists).toEqual(s.consists);
  },
  30000,
);

it('bindet auch eine reguläre Linie an ihre geplante Lok und ignoriert dann den Wechsel', () => {
  const level = levelData('falkenried');
  const stock = level.stock;
  const goods = stock.through.goods!;
  const line = stock.lines.goods!;
  try {
    level.stock = {
      ...stock,
      lines: { ...stock.lines, goods: { ...line, fixedModel: true } },
    };
    const s = startStation(level.id);
    const t = s.goods!;
    const original = t.locomotiveId;
    t.visit = 1;
    expect(() =>
      serviceEngine(s, lineFor(s, 'goods'), goods.alternate!),
    ).toThrow(/nur mit G 8.1/);
    arrivingFormation({ s, service: 'goods', t });
    expect(t.locomotiveId).toBe(original);
    level.stock = stock;
    arrivingFormation({ s, service: 'goods', t });
    expect(s.vehicles[t.locomotiveId].model).toBe(goods.alternate!.model);
    expect(s.vehicles[original]).toBeUndefined();
  } finally {
    level.stock = stock;
  }
}, 30000);

it('übernimmt eine abweichende Bereitstellung und verhindert leere Garnituren', () => {
  const level = levelData('falkenried');
  const stock = level.stock;
  const express = stock.through.express!;
  try {
    level.stock = {
      ...stock,
      through: {
        ...stock.through,
        express: { ...express, staging: { status: 'Ortszug', mode: 'train' } },
      },
    };
    const s = startStation(level.id, false);
    const edge = s.consists[0].path[0].edgeId;
    const c = scheduledConsist(s, 'express', edge);
    expect(c).toMatchObject({ movementMode: 'train', status: 'Ortszug' });
    level.stock.through.express = { ...express, cars: [] };
    expect(() => throughPlan(s, 'express')).toThrow(/Leere Zugbildung/);
  } finally {
    level.stock = stock;
  }
});

it('prüft einen gemischten Wagenpark auch auf einer Expresslinie anhand seiner Vorlage', () => {
  const level = levelData('falkenried');
  const stock = level.stock;
  const mixed = { ...stock.through.special!, prefix: 'lokale-mischung' };
  try {
    level.stock = { ...stock, through: { ...stock.through, express: mixed } };
    const s = startStation(level.id);
    const t = s.express!;
    const formed = arrivingFormation({ s, service: 'express', t });
    expect(formed.order).toEqual(throughWagonIds(mixed));
    expect(validateSave(structuredClone(s)).express?.locomotiveId).toBe(
      t.locomotiveId,
    );
    const pack = s.vehicles[formed.order[0]];
    pack.facing = pack.facing === 1 ? -1 : 1;
    expect(() => validateSave(structuredClone(s))).toThrow();
  } finally {
    level.stock = stock;
  }
}, 30000);
