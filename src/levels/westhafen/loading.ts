import type { LoadingSite } from '../../shared/types';
import { bunker, type LoadingPlan, type LoadingSection } from '../loading-kit';
const split = (
  label: string,
  span: number,
  main?: LoadingSite,
): LoadingSection => ({
  main,
  plate: label + (main ? ' Nord' : ' Süd'),
  name: main ? '{name} Nord' : '{name} Süd',
  bounds: { kind: 'split', span, minimum: 12, end: 6 },
  hint: 'vollständig in einem der beiden Abschnitte vor oder hinter der Weiche',
});
const stones = 'zwischen den beiden Grenzsteinen';
const warehouse = (lead: string, plate: string): LoadingSection => ({
  plate,
  bounds: { kind: 'warehouse', lead, span: 346, end: 6 },
  hint: stones,
});
const bridge: Omit<LoadingSection, 'plate'> = {
  bounds: { kind: 'end', from: 6, to: 108 },
  hint: 'auf K2 oder K3 zwischen den Markierungen der Verladebrücken',
};
const depot: LoadingSection = {
  plate: 'Entladestelle · Bw-Kohle',
  role: 'fireman',
  bounds: { kind: 'end', from: 3, to: 42 },
  hint: 'am Kohlebansen',
  message: bunker,
};
export const westhafenLoading: LoadingPlan = {
  k1: split('K1 · Seefisch', 366),
  k1a: split('K1 · Seefisch', 366, 'k1'),
  f1: split('F1 · Schnittholz', 346),
  f1a: split('F1 · Schnittholz', 346, 'f1'),
  f2: warehouse('hlb4', 'F2 · Kartoffeln'),
  l1: warehouse('hlb5', 'L1 · Stückgut'),
  k2: { ...bridge, plate: 'K2 · Kohle', name: 'Kohleverladung · K2' },
  k3: {
    ...bridge,
    plate: 'K3 · Kohle',
    main: 'k2',
    name: 'Kohleverladung · K3',
    side: -1,
  },
  g4: {
    plate: 'G4 · Ladehof',
    bounds: { kind: 'axis', from: 170, to: 510, margin: 10 },
    hint: stones,
  },
  coal: depot,
  coal2: {
    ...depot,
    plate: null,
    marker: 'none',
    main: 'coal',
    name: '{name} · Gleis 2',
  },
};
