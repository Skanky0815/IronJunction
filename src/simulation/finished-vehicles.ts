const LOCOMOTIVES = new Set(['t3', 't11', 'g8', 'p8']);
const WAGONS = new Set([
  'g',
  'omk',
  'ommk',
  'otmmk',
  'smlru',
  'smlpr',
  'smlprcab',
  'sml',
  'hh',
  'hhcab',
  'pwg',
  'pw',
  'pw3',
  'pw4u',
  'pw4',
  'pwpost',
  'ab3',
  'b3',
  'bc3',
  'c3',
  'd3',
  'cc',
  'abc4',
  'ab4',
  'ab4u',
  'b4u',
  'bc4u',
  'c4u',
]);
export const finishedLocomotive = (c: { key: string }) =>
  LOCOMOTIVES.has(c.key);
export const finishedWagon = (c: { key: string }) => WAGONS.has(c.key);
