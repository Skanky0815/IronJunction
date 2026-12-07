import { describe, expect, it } from 'vitest';
import {
  daylightAt,
  hourOfDay,
  NOON,
  parseHour,
} from '../../src/rendering/daylight';

const at = (hour: number) => daylightAt(hour * 3600);
const brightness = (hour: number) =>
  at(hour).tint.reduce((sum, v) => sum + v, 0) / 3;

describe('daylight', () => {
  it('keeps the original fixed light at midday', () => {
    expect(NOON.tint).toEqual([1, 1, 1]);
    expect(NOON.direct).toBe(1);
    NOON.sun.forEach((v, i) => expect(v).toBeCloseTo([-0.4, -0.5, 0.76][i]));
  });

  it('turns golden in the late afternoon and dark after sunset', () => {
    const golden = at(17.5).tint;
    expect(golden[0]).toBeGreaterThan(golden[2]);
    expect(brightness(21)).toBeLessThan(brightness(19.25));
    expect(brightness(19.25)).toBeLessThan(brightness(13));
    expect(at(21).direct).toBe(0);
  });

  it('keeps the night readable and blue', () => {
    const night = at(23).tint;
    expect(brightness(23)).toBeGreaterThan(0.4);
    expect(night[2]).toBeGreaterThan(night[0]);
  });

  it('changes smoothly from minute to minute over the whole day', () => {
    for (let minute = 0; minute < 1440; minute++) {
      const a = daylightAt(minute * 60),
        b = daylightAt((minute + 1) * 60);
      a.tint.forEach((v, i) =>
        expect(Math.abs(v - b.tint[i])).toBeLessThan(0.02),
      );
      expect(Math.abs(a.direct - b.direct)).toBeLessThan(0.02);
    }
  });

  it('wraps the clock across days', () => {
    expect(hourOfDay(86400 * 3 + 18 * 3600)).toBe(18);
    expect(daylightAt(86400 + 17 * 3600)).toEqual(at(17));
  });

  it('switches lights on only after dusk', () => {
    expect(at(13).lamps).toBe(0);
    expect(at(13).glow).toBe(0);
    expect(at(17.5).lamps).toBe(0);
    expect(at(20.5).lamps).toBeGreaterThan(0.3);
    expect(at(21).lamps).toBeLessThan(0.7);
    expect(at(21).glow).toBeGreaterThan(0.9);
  });

  it('reads a fixed hour as clock time or decimal', () => {
    expect(parseHour('10:30')).toBe(10.5);
    expect(parseHour('17,5')).toBe(17.5);
    expect(parseHour('19')).toBe(19);
    expect(parseHour('abends')).toBeNull();
    expect(parseHour('')).toBeNull();
  });
});
