const params = new URLSearchParams(location.search);
const gameParameters = [
  'fahrplan',
  'kulisse',
  'aufstellung',
  'ansicht',
  'banner',
];

if (gameParameters.some((key) => params.has(key)))
  location.replace(`./spiel.html${location.search}${location.hash}`);
else void import('./landing/entry');
