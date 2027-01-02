import { yard as harbourYard } from '../../westhafen/yard';
import { openingStock } from './opening-stock';
import { yard } from '../../lindenau/yard';
import { branchYards } from './branch-yards';
import { branchIndustry } from './branch-economy';
import { PLACES } from './places';
import { districtLinks, harbourPassenger } from './district-links';
import { passengerDuties, passengerLines } from './passenger-duties';
import type {
  RegionDefinition,
  RegionalPlace,
  PassengerLine,
} from '../definition';
import { sitesForRegion } from './sites';
import { freight } from './freight';
import { depots } from './depots';

function town(id: Parameters<typeof branchIndustry>[0]): RegionalPlace {
  return {
    ...PLACES[id],
    yard: id === 'lindenau' ? yard : branchYards[id],
    economy: { kind: 'town', profile: branchIndustry(id) },
  };
}
const lines: Record<string, PassengerLine> = Object.fromEntries(
  Object.entries(passengerLines).map(([id, route]) => [
    id,
    { route, category: 'P' },
  ]),
);
lines.s = { route: passengerLines.s, category: 'S', stops: ['grossstadt'] };
lines.d = { route: passengerLines.d, category: 'D' };

const sites = sitesForRegion();
export const falkenriedRegion = {
  openingStock,
  id: 'falkenried',
  name: 'Falkenried',
  at: [392, 120],
  places: {
    falkenried: {
      ...PLACES.falkenried,
      yard: {
        head: 'Westkopf',
        tracks: [
          { id: 'Gl3', length: 300, roles: ['receive', 'setOut'] },
          { id: 'Gl4', length: 300, roles: ['receive', 'setOut'] },
          { id: 'Gl5', length: 300, roles: ['receive', 'setOut', 'runAround'] },
        ],
      },

      economy: {
        kind: 'sites',
        sites: sites.falkenried,
        remoteIds: { bw: 'falkenried-bw' },
        exchange: {
          Kohle: 'freeRamp',
          Schnittholz: 'saw',
          Seefisch: 'goodsShed',
          Kartoffeln: 'goodsShed',
          Stückgut: 'goodsShed',
        },
      },
    },
    westhafen: {
      ...PLACES.westhafen,
      yard: harbourYard,

      economy: {
        kind: 'sites',
        sites: sites.westhafen,
        remoteIds: { bw: 'westhafen-bw' },
        exchange: {
          Schnittholz: 'g4',
          Seefisch: 'k1',
          Kartoffeln: 'f2',
          Kohle: 'k2',
          Stückgut: 'l1',
        },
      },
    },
    lindenau: town('lindenau'),
    grossstadt: town('grossstadt'),
    oststadt: town('oststadt'),
    rosenburg: town('rosenburg'),
    kleinwalde: town('kleinwalde'),
    eichenfeld: town('eichenfeld'),
  },
  lines: [
    {
      a: 'grossstadt',
      b: 'westhafen',
      meters: 5000,
      sections: 1,
      main: true,
      double: true,
    },
    {
      a: 'westhafen',
      b: 'rosenburg',
      meters: 5000,
      sections: 2,
      main: true,
      double: true,
    },
    { a: 'rosenburg', b: 'oststadt', meters: 5000, sections: 2, main: true },
    { a: 'grossstadt', b: 'eichenfeld', meters: 11000, sections: 4 },
    { a: 'westhafen', b: 'falkenried', meters: 5000, sections: 2 },
    { a: 'falkenried', b: 'lindenau', meters: 9000, sections: 3 },
    { a: 'rosenburg', b: 'lindenau', meters: 4000, sections: 2 },
    { a: 'lindenau', b: 'kleinwalde', meters: 9000, sections: 3 },
  ],
  borders: districtLinks,
  passengers: {
    lines,
    duties: passengerDuties,
    dwell: harbourPassenger.dwell,
    exceptions: { 1402: { lindenau: 1050 } },
  },
  distribution: freight,
  depots,
} satisfies RegionDefinition;
