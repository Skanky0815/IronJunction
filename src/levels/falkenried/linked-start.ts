import type { LevelData } from '../catalog';

export const linkedStart: LevelData['linkedStart'] = {
  westhafen: {
    shipment: {
      from: 'saw',
      commodity: 'Schnittholz',
      amount: 8,
      wagon: 'rungenwagen',
    },
    extra: {
      id: 'rungenwagen',
      position: { edge: 'saw', fromEnd: 75, status: 'Am Sägewerk' },
      units: [{ id: 'rungenwagen', wagon: 'smlru', number: 'Sml (Ru) 41207' }],
    },
  },
};
