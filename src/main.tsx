const params = new URLSearchParams(location.search);
const gameParameters = [
  'fahrplan',
  'kulisse',
  'aufstellung',
  'ansicht',
  'banner',
];

if (gameParameters.some((key) => params.has(key))) void import('./game');
else void import('./ui/landing/entry');
