import type { StationOperation } from '../regions/definition';
export const regional: StationOperation = {
  service: {
    kind: 'scheduled',
    platforms: {
      through: {},
      terminal: 'platform',
      mixed: {
        consist: 'c1',
        number: 1406,
      },
    },
  },
  freightLink: {
    via: 'lindenau',
    sources: { Kohle: 'eichenfeld', Stückgut: 'grossstadt' },
    receivers: {
      Rundholz: 'saw',
      Getreidesäcke: 'oststadt',
      Kartoffeln: 'lindenau',
    },
  },
  partners: ['lindenau'],
};
