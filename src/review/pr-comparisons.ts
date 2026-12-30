import {
  pr91,
  prBC91,
  prDi91,
  prAB96,
  prFirst83,
  prNext83,
  prCompartment91,
} from '../shared/pr-local';
const comparisons = [
  {
    id: 'pr-abteil91',
    cars: prCompartment91,
    title: 'Abteilwagen 1891 · AB, BC und C',
  },
  {
    id: 'pr-abteil83b',
    cars: prNext83,
    title: 'Abteilwagen 1883 · I 9, I 11 und I 10',
  },
  {
    id: 'pr-abteil83',
    cars: prFirst83,
    title: 'Abteilwagen 1883 · AB und C',
  },
  { id: 'pr-91', cars: pr91, title: 'Nebenbahnwagen 1891' },
  { id: 'pr-bc91', cars: prBC91, title: 'BCi 1891 · Bühnen und Vorbauten' },
  { id: 'pr-di91', cars: prDi91, title: 'IV. Klasse · I 8 und I 8a' },
  { id: 'pr-ab96', cars: prAB96, title: 'ABi 1896 · Bühne und Vorbauten' },
];
export function prComparison() {
  if (typeof location === 'undefined') return;
  const setup = new URLSearchParams(location.search).get('setup');
  return comparisons.find((c) => c.id === setup);
}
