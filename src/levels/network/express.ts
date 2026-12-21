import type { ExpressPlan } from '../../simulation/level-freight';
export const parcelService = {
  service: 'express',
  direction: 'westbound',
  source: 'lindenau',
  destination: 'goodsShed',
  amount: 2,
  probability: 0.4,
  maxLength: 210,
  wagon: {
    id: 'expressgut-1',
    model: 'iic13',
    number: 'G · 11190',
    owner: 'Expressgut',
  },
} satisfies ExpressPlan;
