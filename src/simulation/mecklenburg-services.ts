import type { ServiceClass } from './locomotive-service';
export function mecklenburgServices(
  prussianServices: Record<string, ServiceClass>,
): Record<string, ServiceClass> {
  return {
    'P 8': prussianServices['P 8'],
    'P 3.1': prussianServices['P 3.1'],
    'P 2': {
      ...prussianServices['P 2'],
      info: 'Für leichte Personenzüge im Flachland bis 90 km/h.',
    },
    'G 3': {
      ...prussianServices['G 3'],
      info: 'Die G 3 zieht leichte Nahgüterzüge und Übergaben mit bis zu 45 km/h. Ihr dreiachsiger Tender fasst 10.500 Liter Wasser.',
    },
    'G 8.1': prussianServices['G 8.1'],
    'T 4': {
      tractiveEffort: 78,
      categories: ['P', 'Ng', 'Üb', 'Lz'],
      info: 'Die T 4 zieht leichte Personen- und Nahgüterzüge mit bis zu 45 km/h.',
    },
    VII: prussianServices['P 4.2'],
  };
}
