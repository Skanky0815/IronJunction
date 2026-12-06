import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand } from '../../src/simulation/engine';
import { wagonClasses } from '../../src/simulation/wagon-classes';
import { wagonVehicle } from '../../src/simulation/wagon-vehicles';
import { pushedShunter } from '../../src/rendering/personnel-rules';
import { wagonPersonnelAnchor } from '../../src/rendering/personnel-wagon-anchors';

function sample() {
  const s = createWorld();
  const c = s.consists.find((c) => c.id === 'c1')!;
  const wagons = s.consists.find((c) => c.id === 'c3')!;
  c.vehicleIds = [...wagons.vehicleIds, ...c.vehicleIds];
  wagons.vehicleIds = [];
  c.speed = 1;
  return { s, c };
}

describe('Personal bei geschobenen Rangierfahrten', () => {
  it('besetzt ausschließlich den führenden Endwagen', () => {
    const { s, c } = sample();
    expect(pushedShunter(s, c)).toEqual({
      vehicleId: c.vehicleIds[0],
      end: s.vehicles[c.vehicleIds[0]].facing,
    });
  });
  it.each(['train', 'halt', 'offstage', 'gezogen', 'ohne-lok'] as const)(
    'blendet bei %s aus',
    (reason) => {
      const { s, c } = sample();
      if (reason === 'train') c.movementMode = 'train';
      if (reason === 'halt') c.speed = 0;
      if (reason === 'offstage') c.offstage = 'Lindenau';
      if (reason === 'gezogen') c.vehicleIds.reverse();
      if (reason === 'ohne-lok') c.vehicleIds.pop();
      expect(pushedShunter(s, c)).toBeNull();
    },
  );
  it('folgt einem tatsächlichen Richtungswechsel ohne Positionsumbau', () => {
    const { s, c } = sample();
    c.speed = 0;
    applyCommand(s, { type: 'reverse', consistId: c.id });
    c.speed = 1;
    expect(pushedShunter(s, c)).toBeNull();
    c.speed = 0;
    applyCommand(s, { type: 'reverse', consistId: c.id });
    c.speed = 1;
    expect(pushedShunter(s, c)?.vehicleId).toBe(c.vehicleIds[0]);
  });
  it.each([
    'g',
    'omk',
    'ommk',
    'otmmk',
    'smlru',
    'pw',
    'pwg',
    'pw3',
    'b3',
    'c3',
    'd3',
    'ab3',
    'bc3',
  ])('verwendet beide vorhandenen Trittanker für %s', (key) => {
    const spec = wagonClasses.find((c) => c.key === key)!;
    const { s, c } = sample();
    const v = wagonVehicle(spec, {
      id: 'personal',
      number: '1',
      owner: 'K.P.E.V.',
    });
    s.vehicles[v.id] = v;
    c.vehicleIds[0] = v.id;
    for (const end of [-1, 1] as const) {
      v.facing = end;
      expect(pushedShunter(s, c)).toEqual({ vehicleId: v.id, end });
      const stand = wagonPersonnelAnchor(v, end)!;
      expect(stand).toBeTruthy();
      expect(stand.x * end).toBeGreaterThan(0);
      expect(stand.z).toBeGreaterThan(0);
    }
  });
});
