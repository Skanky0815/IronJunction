import type { ServiceClass } from './locomotive-service';

export const prussianPassengerServices = {
  'P 1': {
    categories: ['P', 'Lz'],
    tractiveEffort: 57,
    info: 'Für leichte Personenzüge bis 70 km/h. Der dreiachsige Tender fasst 10,5 m³ Wasser und 4 t Kohle.',
  },
  'P 2': {
    categories: ['P', 'Lz'],
    tractiveEffort: 48,
    info: 'Für leichte Personenzüge im Flachland bis 80 km/h. Der dreiachsige Tender fasst 10,5 m³ Wasser.',
  },
  'P 3.1': {
    categories: ['E', 'P', 'Lz'],
    tractiveEffort: 52,
    info: 'Für leichte Personen- und Eilzüge im Flachland bis 90 km/h. Der dreiachsige Tender fasst 12 m³ Wasser.',
  },
  'P 3.2': {
    categories: ['E', 'P', 'Lz'],
    tractiveEffort: 55,
    info: 'Zweizylinder-Verbundlok für Personen- und leichte Eilzüge bis 90 km/h. Der dreiachsige Tender fasst 10,5 m³ Wasser.',
  },
  'P 4.1': {
    categories: ['E', 'P', 'Lz'],
    info: 'Bauart Hannover mit zwei gleich großen Zylindern. Für Personen- und leichte Eilzüge bis 90 km/h. Der dreiachsige Tender fasst 15 m³ Wasser.',
  },
  'P 4.2': {
    categories: ['E', 'P', 'Lz'],
    tractiveEffort: 60,
    info: 'Verbundlok für Personen- und leichte Eilzüge bis 90 km/h. Der vierachsige Tender fasst 16 m³ Wasser.',
  },
  'P 6': {
    categories: ['E', 'P', 'Eg', 'Lz'],
    tractiveEffort: 117,
    info: 'Für schwere Personenzüge, Eilzüge und Eilgüterzüge bis 90 km/h. Der Tender fasst 16 m³ Wasser und 5 t Kohle.',
  },
  'P 7': {
    categories: ['E', 'P', 'Lz'],
    tractiveEffort: 98,
    info: 'Vierzylinder-Verbundlok für schwere Personenzüge im Hügelland bis 90 km/h. Der Tender fasst 16 m³ Wasser und 5 t Kohle.',
  },
  'P 10': {
    categories: ['D', 'E', 'P', 'Lz'],
    info: 'Dreizylinderlok für schwere Schnell- und Personenzüge bis 110 km/h. Der Tender fasst 31,5 m³ Wasser und 7 t Kohle. Ab 1922 für die Reichsbahn gebaut, hier in fiktiver K.P.E.V.-Lackierung.',
  },
  'P 8': {
    categories: ['D', 'E', 'P', 'Msdz', 'Eg', 'Lz'],
    info: 'Vielseitige Personenzuglok, eine der meistgebauten deutschen Dampflokomotiven. Zieht Personen- und Eilzüge; rückwärts nur langsam.',
  },
} satisfies Record<string, ServiceClass>;
