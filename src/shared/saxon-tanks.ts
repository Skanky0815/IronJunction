export const saxonTankTypes = [
  {
    key: 'saxSpirit',
    offset: 1,
    name: 'Spirituswagen',
    first: 502378,
    cab: false,
    since: 1903,
  },
  {
    key: 'saxLoebtau',
    offset: 0,
    name: 'Löbtauer Spritfabrik',
    first: 502094,
    cab: true,
    since: 1910,
  },
  {
    key: 'saxFeher',
    offset: 3,
    name: 'Nicolae Feher',
    first: 503639,
    cab: false,
    since: 1914,
  },
  {
    key: 'saxGoerlitz',
    offset: 2,
    name: 'Görlitz 1918',
    first: 505088,
    cab: true,
    since: 1918,
  },
  {
    key: 'saxDea',
    offset: 5,
    name: 'DEA',
    first: 503318,
    cab: false,
    since: 1915,
  },
  {
    key: 'saxRositz',
    offset: 4,
    name: 'Rositzer Zuckerraffinerie',
    first: 503438,
    cab: true,
    since: 1913,
  },
  {
    key: 'saxKfw',
    offset: 7,
    name: 'Insp. Kfw.',
    first: 504616,
    cab: false,
    since: 1917,
  },
  {
    key: 'saxPaucker',
    offset: 6,
    name: 'Jacques Paucker',
    first: 504313,
    cab: true,
    since: 1916,
  },
].map((t) => ({ ...t, model: 'P · ' + t.name, number: t.first + ' P' }));

export const saxonTankKeys = saxonTankTypes.map((t) => t.key);
const reservedNumbers = saxonTankTypes
  .map((t) => t.first)
  .filter((n) => n >= 502379)
  .sort((a, b) => a - b);
export function saxonTankNumber(key: string, serial: number) {
  const type = saxonTankTypes.find((t) => t.key === key);
  if (!type) return;
  if (serial === 1) return type.number;

  let next = 502379 + saxonTankTypes.length * (serial - 2) + type.offset;
  for (const reserved of reservedNumbers) if (next >= reserved) next++;
  return next + ' P';
}
