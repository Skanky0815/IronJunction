import { privateWagons } from '../shared/private-wagons';
import type { WagonDraft } from './wagon-classes';
import type { Car } from './through-fleet';

export const privateClasses = privateWagons.map((t): WagonDraft => ({
  key: t.key,
  model: t.model,
  mark: 'P',
  group: 'Güter',
  shape: 'tank',
  name: (t.cargo === 'Spiritus' ? 'Bassinwagen ' : 'Topfwagen ') + t.number,
  pattern: pattern(t),
  since: t.since,
  axles: 2,
  axleBase: t.axleBase,
  length: t.length,
  weight: t.cab ? 10.9 : 10.1,
  capacity: t.capacity,
  loads: [t.cargo],
  cab: t.cab ? 'always' : 'none',
  assumed: [
    'Eigengewicht',
    ...(t.sheet === '402' ? [] : ['Ladegewicht']),
    ...(['401', '176'].includes(t.sheet) ? ['Gebaut ab'] : []),
  ],
  info:
    t.owner +
    '. ' +
    usage(t) +
    ' ' +
    (t.braked ? 'Die Handbremse wirkt nur mit Bremser.' : 'Ungebremst.'),
}));
function pattern(t: (typeof privateWagons)[number]) {
  return (
    'Blatt ' +
    t.sheet +
    ' · ' +
    t.number +
    (t.sheet === '408' ? ' · ' + t.since : '')
  );
}
function usage(t: (typeof privateWagons)[number]) {
  if (!t.active) return 'Ursprungszustand vor dem Umbau von 1903.';
  return t.cargo === 'Spiritus'
    ? 'Befördert Spiritus im Durchgangsgüterzug.'
    : 'Kehrt leer im Durchgangsgüterzug zurück.';
}
const spirits = privateWagons.filter((t) => t.cargo === 'Spiritus');
const jars = privateWagons.filter((t) => t.active && t.cargo === 'Säure');
export function privateCar(roll: number): Car {
  const active = roll < 0.5 ? spirits : jars;
  const t = active[Math.floor(((roll * 2) % 1) * active.length)];
  const loaded = t.cargo === 'Spiritus';
  return {
    mark: 'P',
    key: t.key,
    cargo: loaded ? t.cargo : 'Leer',
    load: loaded ? t.capacity : 0,
    brakeCab: t.cab,
  };
}
