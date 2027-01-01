import type { ServiceClass } from './locomotive-service';
export function oldenburgServices(
  prussianServices: Record<string, ServiceClass>,
) {
  return {
    'P 8': prussianServices['P 8'],
    'S 5.2': {
      ...prussianServices['S 5.2'],
      info: 'Für Schnell- und Eilzüge bis 100 km/h. Der vierachsige Tender fasst 20 m³ Wasser und 5 t Kohle.',
    },
    'S 3': {
      ...prussianServices['S 3'],
      info: 'Die Oldenburger S 3 fährt leichte Schnell- und Eilzüge bis 95 km/h. Der vierachsige Tender fasst 20 m³ Wasser und 5 t Kohle.',
    },
    'T 5.1': prussianServices['T 5.1'],
    'P 4.1': {
      ...prussianServices['P 4.1'],
      info: 'Für Personen- und leichte Eilzüge bis 90 km/h. Plane mit 12 m³ Wasser und 4 t Kohle kürzere Wege zwischen den Versorgungsstopps.',
    },
    'P 4.2': {
      ...prussianServices['P 4.2'],
      info: 'Verbundlok für Personen- und leichte Eilzüge bis 90 km/h. Der größere Tender fasst 20 m³ Wasser.',
    },
    'T 13': prussianServices['T 13'],
    'T 13.1': prussianServices['T 13.1'],
  };
}
