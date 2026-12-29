import {
  americanCars,
  swabianModels,
  americanTruck,
  swabianCars,
} from '../shared/bay-local-spec';
import type { WagonDraft } from './wagon-classes';
export const swabianWagons: WagonDraft[] = [
  {
    key: 'wueGep',
    mark: 'GEP',
    model: swabianModels.wueGep.name,
    name: 'Gepäckwagen amerikanischer Bauart',
    group: 'Person',
    shape: 'van',
    since: 1865,
    weight: 16,
    axles: 4,
    ...americanTruck,
    length: swabianModels.wueGep.length,
    capacity: 5,
    loads: ['Reisegepäck', 'Expressgut'],
    goods: [{ commodity: 'Expressgut', amount: 5, duration: 60 }],
    assumed: [
      'Eigengewicht',
      'Ladegewicht',
      'Gebaut ab',
      'Länge über Puffer',
      'Achsstand',
      'Drehzapfenabstand',
    ],
    info: 'Württembergischer Gepäckwagen mit zwei offenen Bühnen, Handbremse und seitlichen Ladeschiebetüren.',
  },
  ...Object.entries(americanCars).map(([key, c]): WagonDraft => ({
    key,
    mark: key === 'wueBC39' ? 'BC' : 'C4',
    model: c.name,
    group: 'Person',
    shape: 'corridor',
    name:
      key === 'wueBC39'
        ? 'Durchgangswagen II./III. Klasse'
        : 'Durchgangswagen IV. Klasse',
    since: key === 'wueBC39' ? 1865 : 1899,
    weight: 20,
    axles: 4,
    ...americanTruck,
    length: c.length,
    capacity: 0,
    seats: key === 'wueBC39' ? '16 II. · 44 III. Klasse' : '64 IV. Klasse',
    loads: ['Reisende'],
    assumed: [
      'Eigengewicht',
      'Sitzplätze',
      'Gebaut ab',
      'Länge über Puffer',
      'Achsstand',
      'Drehzapfenabstand',
    ],
    info: 'Württembergischer Vierachser amerikanischer Bauart mit offenen Bühnen, Handbremse und durchgehender Druckluftbremse.',
  })),
  ...Object.entries(swabianCars).map(([key, c]): WagonDraft => ({
    key,
    mark: c.name,
    model: c.name,
    group: 'Person',
    shape: 'corridor',
    name:
      key === 'ci05' || key === 'wueE'
        ? 'Durchgangswagen III. Klasse'
        : 'Durchgangswagen IV. Klasse',
    since: { ci05: 1904, di08: 1908, wueE: 1899, wueE4: 1907 }[key]!,
    weight: 15,
    axles: 2,
    axleBase: 8,
    length: c.length,
    capacity: 0,
    seats:
      c.seats +
      (key === 'ci05' || key === 'wueE' ? ' III. Klasse' : ' IV. Klasse'),
    loads: ['Reisende'],
    assumed: [
      'Eigengewicht',
      'Sitzplätze',
      ...(key.startsWith('wue')
        ? ['Gebaut ab', 'Länge über Puffer', 'Achsstand']
        : []),
    ],
    info: 'Württembergischer Zweiachser mit offenen Bühnen, Handbremse und durchgehender Druckluftbremse.',
  })),
];
