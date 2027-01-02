import { GOE_V, MFFE_X } from '../shared/regional-studies';
import type { WagonDraft } from './wagon-classes';

export function regionalGoods(a8: WagonDraft): WagonDraft[] {
  return [
    shortWorkWagon,
    {
      ...a8,
      brakeAlternative: undefined,
      model: GOE_V,
      key: 'goe16614',
      mark: 'Venmz',
      name: 'Oldenburgischer Verschlagwagen',
      pattern: 'A8 · Venmz · Oldenburg',
      info: 'Ungebremster Verschlagwagen mit zwei Ladeebenen für 15 t Kleinvieh.',
      assumed: [
        'Baumuster',
        'Gebaut ab',
        'Achsstand',
        'Länge über Puffer',
        'Eigengewicht',
        'Ladegewicht',
      ],
    },
  ];
}
const shortWorkWagon: WagonDraft = {
  key: 'mffe4920',
  model: MFFE_X,
  mark: 'X',
  name: 'Mecklenburgischer Arbeitswagen',
  group: 'Güter',
  shape: 'open',
  pattern: 'M.F.F.E. · kurze Bauart',
  since: 1900,
  axles: 2,
  axleBase: 3.4,
  length: 5.5,
  weight: 4.6,
  capacity: 6,
  cab: 'none',
  loads: ['Schotter', 'Schwellen', 'Bahnmaterial'],
  goods: [{ commodity: 'Schotter', amount: 6, duration: 36 }],
  info: 'Kurzer Bahndienstwagen für 6 t Schotter. Die Handbremse auf der offenen Bühne braucht einen Bremser.',
  assumed: ['Bremsgewicht', 'Gebaut ab', 'Ladegewicht'],
};
