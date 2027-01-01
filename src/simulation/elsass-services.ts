import type { ServiceClass } from './locomotive-service';
export function elsassServices(prussianServices: Record<string, ServiceClass>) {
  return {
    'S 10.1 von Borries': {
      ...prussianServices['S 10.1'],
      info: 'E.L. 1105 bis 1116 mit Antrieb auf die erste Kuppelachse für schwere Schnell- und Eilzüge bis 120 km/h.',
    },
    'S 10.1': prussianServices['S 10.1'],
    'G 3': prussianServices['G 3'],
    'G 8.1': prussianServices['G 8.1'],
    'G 10': prussianServices['G 10'],
    'G 12.1': prussianServices['G 12.1'],
    'G 12': prussianServices['G 12'],
    'S 5': express(prussianServices['S 5.1']),
    'S 4': {
      ...prussianServices['S 4'],
      info: 'Heißdampflok für Schnell- und Eilzüge im Flachland. Der dreiachsige Tender fasst 15 m³ Wasser.',
    },
    'S 3': prussianServices['S 3'],
    'T 9.3': prussianServices['T 9.3'],
    'T 12': prussianServices['T 12'],
    'T 13': prussianServices['T 13'],
    'T 14': prussianServices['T 14'],
    'T 16': prussianServices['T 16'],
    'T 16.1': prussianServices['T 16.1'],
    'T 18': {
      categories: prussianServices['T 18'].categories,
      info: 'Die E.L. T 18 zieht Schnell-, Eil- und Personenzüge in beiden Richtungen mit bis zu 100 km/h.',
    },
  };
}

function express(base: ServiceClass) {
  return {
    ...base,
    info: 'Die E.L. S 5 der Bauart de Glehn zieht leichte und mittelschwere Schnell- und Eilzüge bis 100 km/h. Der Tender fasst 18 m³ Wasser und 5 t Kohle.',
  };
}
