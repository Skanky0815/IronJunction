import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { createWheelPhases } from '../../src/rendering/wheel-motion';

describe('Gemeinsame Radphase', () => {
  it('dreht nach zurückgelegtem Weg, kehrt mit der Richtung um und hält bei Stillstand', () => {
    const s = createWorld();
    const wheels = createWheelPhases();
    const id = Object.keys(s.vehicles)[0];
    const v = s.vehicles[id];
    wheels.advance(s);
    expect(wheels.phase(id)).toBe(0);
    v.mileage += 0.00025;
    wheels.advance(s);
    expect(wheels.moved(id)).toBe(true);
    expect(wheels.phase(id)).toBeCloseTo(-0.5 * v.facing);
    wheels.advance(s);
    expect(wheels.moved(id)).toBe(false);
    expect(wheels.phase(id)).toBeCloseTo(-0.5 * v.facing);
    v.facing = -v.facing as 1 | -1;
    v.mileage += 0.00025;
    wheels.advance(s);
    expect(wheels.phase(id)).toBeCloseTo(0);
  });

  it('vergisst Fahrzeuge, die nicht mehr im Spielstand sind', () => {
    const s = createWorld();
    const wheels = createWheelPhases();
    const id = Object.keys(s.vehicles)[0];
    wheels.advance(s);
    s.vehicles[id].mileage += 0.001;
    wheels.advance(s);
    delete s.vehicles[id];
    wheels.advance(s);
    expect(wheels.phase(id)).toBe(0);
  });
});
