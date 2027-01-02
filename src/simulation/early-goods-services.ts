import type { ServiceClass } from './locomotive-service';

export const earlyGoodsServices: Record<string, ServiceClass> = {
  'G 1': {
    categories: ['Ng', 'Üb', 'Lz'],
    tractiveEffort: 62,
    info: 'Die G 1 zieht leichte Nahgüterzüge und Übergaben bis 45 km/h. Ihr zweiachsiger Tender fasst 8.000 Liter Wasser und 4 t Kohle.',
  },
  'G 2': {
    categories: ['Ng', 'Üb', 'P', 'Lz'],
    tractiveEffort: 60,
    info: 'Die G 2 zieht leichte Nahgüterzüge, Übergaben und Personenzüge bis 65 km/h. Ihr dreiachsiger Tender fasst 10.500 Liter Wasser und 5 t Kohle.',
  },
  'G 4.1': {
    categories: ['Ng', 'Üb', 'Lz'],
    tractiveEffort: 86,
    info: 'Die G 4.1 zieht Nahgüterzüge und Übergaben bis 45 km/h. Mit 12.000 Litern Wasser und 5 t Kohle hat sie mehr Wasservorrat als die G 3.',
  },
  'G 4.2': {
    categories: ['Ng', 'Üb', 'Lz'],
    tractiveEffort: 80,
    info: 'Die G 4.2 zieht Nahgüterzüge und Übergaben bis 55 km/h. Ihr Tender fasst 10.500 Liter Wasser und 5 t Kohle.',
  },
  'G 4.3': {
    categories: ['Ng', 'Üb', 'Lz'],
    tractiveEffort: 90,
    info: 'Die G 4.3 zieht Nahgüterzüge und Übergaben bis 60 km/h. Ihr dreiachsiger Tender fasst 10.500 Liter Wasser und 4 t Kohle.',
  },
  'G 5.1': {
    categories: ['Eg', 'Ng', 'Üb', 'P', 'Lz'],
    tractiveEffort: 90,
    info: 'Die G 5.1 zieht Nah- und Eilgüterzüge, Übergaben und Personenzüge bis 65 km/h. Im Tender führt sie 12.000 Liter Wasser und 5 t Kohle mit.',
  },
  'G 5.4': {
    categories: ['Eg', 'Ng', 'Üb', 'P', 'Lz'],
    tractiveEffort: 103,
    info: 'Die G 5.4 zieht Nah- und Eilgüterzüge, Übergaben und Personenzüge bis 65 km/h. Im Tender führt sie 12.000 Liter Wasser und 5 t Kohle mit.',
  },
};
