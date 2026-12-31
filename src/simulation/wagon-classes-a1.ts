import { saxA1Styles } from '../shared/saxon-a1';
import { mineralFreight, freightLoad } from './wagon-cargo';
import type { WagonDraft } from './wagon-classes';
const a1: WagonDraft = {
  group: 'Güter',
  assumed: [],
  axleBase: 4,

  key: 'omk',
  pattern: 'A1',
  shape: 'open',
  mark: 'Omk',
  name: 'Offener Güterwagen, niedrige Bordwand',
  model: 'Om · Offener Verbandswagen',
  since: 1910,
  axles: 2,
  length: 8.8,
  withCab: { length: 8.8, weight: 9.3, assumed: ['Eigengewicht'] },
  weight: 8.5,
  capacity: 15,
  loads: ['Schotter', 'Steine', 'Ziegel', 'Kohle'],
  cab: 'optional',
  info: 'Verbandsbauart A1 für Steine, Ziegel und Schotter. Im Spiel holt er Schotter im Schotterwerk, bringt Rundholz zum Sägewerk und Kohle zum Bw.',
  goods: [
    ...mineralFreight(15, 90, 150),
    { commodity: 'Rundholz', amount: 12, duration: 120 },
    freightLoad('Zuckerrüben', 15, 4),
    freightLoad('Rübenschnitzel', 12, 4),
    freightLoad('Ton', 15, 4),
    freightLoad('Ziegel', 15, 7.5),
    freightLoad('Dachpfannen', 12, 7.5),
  ],
};
export const a1Wagons: WagonDraft[] = [
  a1,
  ...saxA1Styles.map(({ key, model, number, cab }): WagonDraft => ({
    ...a1,
    ...(cab ? a1.withCab : {}),
    withCab: undefined,
    key,
    model,
    name: 'Sächsischer offener Güterwagen ' + number,
    cab: cab ? 'always' : 'none',
    pattern:
      'A1 · Sachsen ' +
      number +
      (cab ? ' · mit Bremserhaus' : ' · mit offener Bremserbühne'),
    info:
      'Bis zu 15 t Schüttgut oder 12 t Rundholz. Die Handbremse ' +
      (cab ? 'im Bremserhaus' : 'auf der offenen Bühne') +
      ' wirkt nur mit Bremser.',
  })),
];
