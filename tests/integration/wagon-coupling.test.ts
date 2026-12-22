import { settleShunter } from '../helpers/uncouple';
import { expect, it } from 'vitest';
import { g10GameSetup } from '../../src/review/g10-game-setup';
import { wagonClasses, wagonSpec } from '../../src/simulation/wagon-classes';
import { applyCommand } from '../../src/simulation/engine';
import { vehiclePoses } from '../../src/simulation/track';
import { couplerPoints } from '../../src/simulation/couplers';

const base = g10GameSetup();

const samples = [
  { key: 'g', cab: false, facing: 1, end: 'rear' },
  { key: 'g', cab: true, facing: -1, end: 'front' },
  { key: 'ot', cab: false, facing: -1, end: 'rear' },
  { key: 'iic13', cab: true, facing: 1, end: 'front' },
  { key: 'ssml', cab: true, facing: -1, end: 'front' },
  { key: 'hh', cab: false, facing: 1, end: 'rear' },
  { key: 'b4u', cab: false, facing: 1, end: 'front' },
  { key: 'bcl05', cab: false, facing: -1, end: 'rear' },
] as const;

const variants = samples.map(({ key, ...rest }) => ({
  model: wagonClasses.find((c) => c.key === key)!.model,
  ...rest,
}));

it.each(variants)(
  'kuppelt $model (Haus=$cab, Richtung=$facing) am Ende $end mit O- und G-Wagen',
  ({ model, cab, facing, end }) => {
    const s = structuredClone(base),
      train = s.consists.find((c) => c.id === 'c3')!;
    Object.assign(s.vehicles['wagen-04'], {
      model,
      ...wagonSpec(model, cab),
      facing,
    });
    s.consists.find((c) => c.id === 'c2')!.vehicleIds = [
      'wagen-02',
      'wagen-03',
    ];
    train.vehicleIds = ['lok-01', 'wagen-01', 'wagen-05', 'wagen-04'];
    s.consists.push({
      ...structuredClone(train),
      id: 'parked-g10',
      vehicleIds: ['wagen-06'],
      head: 300,
    });
    if (end === 'front')
      applyCommand(s, { type: 'reverse', consistId: train.id });
    const before = vehiclePoses(s),
      ids = Object.keys(s.vehicles).sort();
    applyCommand(s, {
      type: 'split',
      consistId: train.id,
      after: end === 'rear' ? 1 : 3,
    });
    settleShunter(s);
    const locomotive = s.consists.find((c) => c.vehicleIds.includes('lok-01'))!;
    expect(locomotive.vehicleIds).toEqual(['lok-01']);
    expect(couplerPoints(s).some((p) => p.kind === 'couple')).toBe(true);
    applyCommand(s, { type: 'couple', consistId: locomotive.id });
    settleShunter(s);
    expect(locomotive.vehicleIds).toHaveLength(4);
    expect(s.consists.flatMap((c) => c.vehicleIds).sort()).toEqual(ids);
    for (const pose of vehiclePoses(s)) {
      const original = before.find((p) => p.id === pose.id)!;
      expect(pose.x).toBeCloseTo(original.x, 6);
      expect(pose.y).toBeCloseTo(original.y, 6);
      expect(pose.angle).toBeCloseTo(original.angle, 6);
    }
  },
);
