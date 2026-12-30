import { vehicleBrakemanParts } from '../../src/rendering/vehicle-brakeman';
import { ccNumber } from '../../src/rendering/cc-lettering';
import { ccDoorDrives } from '../../src/rendering/cc-motion';
import { ccSeatSlots } from '../../src/rendering/cc-interior';
import { axlesOf } from '../../src/ui/sound/rolling-axles';
import { expect, it } from 'vitest';
import { wagonClasses } from '../../src/simulation/wagon-classes';
import { wagonVehicle } from '../../src/simulation/wagon-vehicles';
import { placedCoachParts } from '../../src/rendering/compartment-coach-model';
import { placedCcParts } from '../../src/rendering/cc-model';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import type { CoachLivery } from '../../src/rendering/compartment-coach-spec';

it.each([
  ['ab3', 11.6, 6.5],
  ['b3', 12.2, 6.5],
  ['bc3', 12.2, 7.5],
  ['c3', 11.3, 7],
  ['d3', 12.2, 7.5],
] as const)(
  'keeps %s catalogue, vehicle, buffer length and axle positions coherent',
  (key, length, axleBase) => {
    const spec = wagonClasses.find((c) => c.key === key)!,
      vehicle = wagonVehicle(spec, {
        id: 'probe',
        number: key,
        owner: 'probe',
      });
    expect(vehicle.length).toBe(length);
    expect(spec.axleBase).toBe(axleBase);
    expect(spec.pattern).toBeTruthy();
    for (const angle of [0, Math.PI]) {
      const parts = placedCoachParts(key as CoachLivery, angle),
        front = assemblyAnchor(parts, 'coach', 'couplingTrigger:1')!,
        rear = assemblyAnchor(parts, 'coach', 'couplingTrigger:-1')!,
        axles = parts.filter((p) => /^coach:axle:/.test(p.id));
      expect(Math.hypot(front.x - rear.x, front.y - rear.y)).toBeCloseTo(
        length,
      );
      expect(axles).toHaveLength(3);
      const xs = axles.map((p) => p.position.x);
      expect(Math.max(...xs) - Math.min(...xs)).toBeCloseTo(axleBase);
    }
  },
);

it.each([
  'cc',
  'abc4',
  'ab4',
  'bcc05',
  'bcc07',
  'cc04',
  'cc06',
  'cc12',
  'cc12a',
  'bb18',
  'cc18',
  'sax3322',
  'saxOne',
  'saxAB97',
  'saxBC97',
  'saxBC',
  'saxAB',
  'saxC13',
] as const)('matches body length and pivot distance for %s', (key) => {
  const spec = wagonClasses.find((c) => c.key === key)!,
    parts = placedCcParts(key === 'abc4' ? 'abcc' : key),
    a = assemblyAnchor(parts, 'cc', 'couplingTrigger:1')!,
    b = assemblyAnchor(parts, 'cc', 'couplingTrigger:-1')!,
    front = assemblyAnchor(parts, 'cc:bogie:front', 'pivot')!,
    rear = assemblyAnchor(parts, 'cc:bogie:rear', 'pivot')!;
  const [length, base] =
    key === 'bb18' || key === 'cc18'
      ? [19.2, 12.25]
      : key === 'saxAB97'
        ? [16.01, 9.5]
        : key === 'saxBC97'
          ? [17.83, 11.5]
          : key === 'saxC13'
            ? [18.37, 11]
            : key === 'saxAB'
              ? [20.33, 13.9]
              : key === 'saxBC'
                ? [20.11, 12.5]
                : key.startsWith('sax')
                  ? [20, 13.5]
                  : [
                      key === 'bcc07'
                        ? 18.73
                        : ['cc06', 'cc12', 'cc12a'].includes(key)
                          ? 18.62
                          : 18.55,
                      12.25,
                    ];
  expect(spec.length).toBe(length);
  expect(spec.bogieBase).toBe(base);
  expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeCloseTo(length);
  expect(Math.hypot(front.x - rear.x, front.y - rear.y)).toBeCloseTo(base);
});

it.each([
  'bcc05',
  'bcc07',
  'cc04',
  'cc06',
  'cc12',
  'cc12a',
  'bb18',
  'cc18',
] as const)(
  'prüft Personal, Nummer, Achssound und Abteiltüren für %s',
  (key) => {
    const spec = wagonClasses.find((c) => c.key === key)!;
    const v = wagonVehicle(spec, {
      id: key,
      number: spec.mark + ' 317',
      owner: 'K.P.E.V.',
    });
    expect(ccNumber(key, v.number)).toBe('Erfurt 317');
    expect(axlesOf(v)).toEqual(
      key.startsWith('cc12') || key.endsWith('18')
        ? [-7.2, -5.05, 5.05, 7.2]
        : [-7.375, -4.875, 4.875, 7.375],
    );
    const seats = ccSeatSlots(key);
    expect(seats.filter((s) => s.klass === '2')).toHaveLength(
      key === 'bb18' ? 42 : spec.mark === 'BCC' ? 18 : 0,
    );
    expect(seats.filter((s) => s.klass === '3')).toHaveLength(
      key === 'bb18' ? 0 : spec.mark === 'BCC' ? 48 : 72,
    );
    for (const side of [-1, 1] as const) {
      expect(vehicleBrakemanParts(v, side).length).toBeGreaterThan(0);
      const parts = placedCcParts(
        key,
        0,
        ccDoorDrives(key, { doorSide: side, door: 1, wheelAngle: 0 }),
      );
      expect(
        parts.filter(
          (p) => p.id.startsWith('cc:door:') && Math.sign(p.angle) === side,
        ),
      ).toHaveLength(key === 'bb18' ? 7 : 9);
      expect(
        parts.filter((p) => p.id.startsWith('cc:door:') && p.angle === 0),
      ).toHaveLength(key === 'bb18' ? 7 : 9);
    }
  },
);
