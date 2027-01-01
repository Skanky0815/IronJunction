import { bayMixed, mixedKeys } from '../shared/bay-mixed';
import { localBase } from '../shared/bay-local-spec';
import type { WagonDraft } from './wagon-classes';

export const mixedWagons = mixedKeys.map((key): WagonDraft => {
  const c = bayMixed[key],
    fast = key === 'bayNwl',
    passenger = key === 'bayCig';
  return {
    key,
    model: c.name,
    mark: fast ? 'Nwl' : passenger ? 'Cig Bay 96' : 'Nmi',
    name: fast
      ? 'Schnellgutwagen'
      : 'Fakultativwagen · ' + (passenger ? 'III. Klasse' : 'Stückgut'),
    group: passenger ? 'Person' : 'Güter',
    shape: passenger ? 'corridor' : 'covered',
    pattern:
      'K.Bay.Sts.B. · Blatt ' + (fast ? '280' : passenger ? '278 II' : '278 I'),
    since: fast ? 1902 : 1896,
    axles: fast ? 3 : 2,
    axleBase: localBase(key),
    length: c.length,
    weight: fast ? 12 : passenger ? 11.42 : 11.12,
    capacity: fast ? 5 : passenger ? 0 : 15,
    cab: fast ? 'always' : 'none',
    ...usage(key),
    assumed: assumptions(fast),
    info: fast
      ? 'Dreiachsiger Stückgutwagen für schnelle Personenzüge mit Dampfheizleitung und Westinghouse-Bremse.'
      : 'Die Einrichtung für Güter oder Reisende bleibt nach dem Kauf fest.',
  };
});
function usage(key: string): Pick<WagonDraft, 'loads' | 'goods' | 'seats'> {
  if (key === 'bayCig') return { seats: '40 III. Klasse', loads: ['Reisende'] };
  const amount = key === 'bayNwl' ? 5 : 15;
  return {
    loads: ['Stückgut'],
    goods: [{ commodity: 'Stückgut', amount, duration: amount * 6 + 12 }],
  };
}

function assumptions(fast: boolean) {
  return [
    'Höchstgeschwindigkeit',
    'Bremsgewicht',
    'Anstrich',
    ...(fast ? ['Eigengewicht', 'Ladegewicht'] : []),
  ];
}
