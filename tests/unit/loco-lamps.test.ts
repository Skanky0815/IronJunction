import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import {
  isTailLocomotive,
  locoLampSpots,
} from '../../src/rendering/loco-lamps';

describe('Loklampen', () => {
  it('zeigt bei Zugfahrt vorn zwei weiße und als Zugschluss hinten zwei rote Lampen', () => {
    for (const facing of [1, -1]) {
      expect(locoLampSpots(facing, 'train')).toEqual([
        { end: facing, side: -1, red: false },
        { end: facing, side: 1, red: false },
      ]);
      const tail = locoLampSpots(facing, 'train', true).filter((s) => s.red);
      expect(tail.map((s) => s.end)).toEqual([-facing, -facing]);
      expect(tail.map((s) => s.side)).toEqual([-1, 1]);
    }
  });

  it('erkennt Leerfahrt und Schieben, aber nicht Rangierfahrt oder Lok an der Spitze', () => {
    const s = createWorld(),
      c = s.consists.find((x) => x.vehicleIds.includes('lok-01'))!;
    c.movementMode = 'train';
    c.vehicleIds = ['lok-01'];
    expect(isTailLocomotive(c, 'lok-01')).toBe(true);
    c.vehicleIds = ['wagen-04', 'lok-01'];
    expect(isTailLocomotive(c, 'lok-01')).toBe(true);
    c.vehicleIds = ['lok-01', 'wagen-04'];
    expect(isTailLocomotive(c, 'lok-01')).toBe(false);
    c.vehicleIds = ['lok-01'];
    c.movementMode = 'shunt';
    expect(isTailLocomotive(c, 'lok-01')).toBe(false);
  });
});
