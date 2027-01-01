const common = { length: 8.224, axleBase: 3.65, height: 3.212 };
export const bayTanks = [
  {
    ...common,
    id: '401',
    sheet: '401',
    lettering: [
      'Spritfabrik vorm. G. C. Krausser in Nürnberg-Ostbahnhof',
      'Filiale der Presshefen u. Spiritus-Fabrik A.G. vorm. J. M. Bast',
    ],
    number: '502070',
    model: 'P · Bayern 401 · 502070',
    owner: 'Spritfabrik vorm. G. C. Krausser, Nürnberg-Ostbahnhof',
    cab: true,
    braked: true,
    centers: [0.075],
  },
  {
    ...common,
    id: '402',
    sheet: '402',
    lettering: ['Gebr. Macholl', 'München'],
    number: '502041',
    model: 'P · Bayern 402 · 502041',
    owner: 'Gebr. Macholl, München',
    cab: false,
    braked: false,
    centers: [-1.17, 1.42],
  },
];
export const bayTankStudies = [
  ...bayTanks,
  {
    ...bayTanks[1],
    id: '402-berlin',
    model: 'P · Bayern 402 · 502041 · Berlin (Modellstudie)',
    owner: 'Spiritus-Zentrale Berlin',
    lettering: ['SPIRITUS-ZENTRALE', 'BERLIN'],
  },
];
export type BayTank = (typeof bayTanks)[number];
export const bayTank = (model?: string) =>
  bayTankStudies.find((t) => t.model === model);
