import {
  bayCovered,
  bayCoveredTypes,
  bayCoveredSize,
} from '../shared/bay-covered';
import type { Purchase } from '../shared/types';
import type { WagonDraft } from './wagon-classes';
import { freightLoad } from './wagon-cargo';

export const milkWagons: WagonDraft[] = bayCoveredTypes.map((t) => ({
  key: t.id,
  model: t.model,
  group: 'Güter',
  shape: 'covered',
  mark: t.cab ? 'Nm' : 'Gk',
  name: t.cab ? 'Lüftungswagen' : 'Milchwagen',
  pattern: 'Bayern · Blatt ' + (t.cab ? '276' : '372'),
  since: t.cab ? 1897 : 1908,
  ...bayCoveredSize,
  axles: 2,
  weight: t.cab ? 11.2 : 12.1,
  capacity: t.cab ? 15 : 12,
  cab: t.cab ? 'always' : 'none',
  loads: ['Rohmilch'],
  goods: [freightLoad('Rohmilch', 12, 6)],
  assumed: [t.cab ? 'Eigengewicht' : 'Ladegewicht'],
  info: t.cab
    ? 'Belüfteter Wagen mit Druckluft- und Handbremse. Bis 12 t Rohmilch in Kannen.'
    : 'Isolierter Milchwagen mit Druckluftbremse und zwei Schiebetüren je Seite. Bis 12 t Rohmilch in Kannen.',
}));
export function milkNumber(model: string, serial: number) {
  const t = bayCovered(model);
  if (!t) return;
  const n = t.cab ? 45000 + serial : 81301 + ((25 + serial) % 50);
  return String(n).replace(/(\d{3})$/, ' $1');
}
export function milkSoldOut(model: string, purchases: Purchase[]) {
  const t = bayCovered(model);
  return (
    t && purchases.filter((p) => p.model === model).length >= (t.cab ? 250 : 50)
  );
}
