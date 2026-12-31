import type { TownSize } from '../../shared/towns';
import { FALKENRIED_SUPPLY } from '../falkenried/industries';
import { WESTHAFEN_SUPPLY } from '../westhafen/industries';
import { townSupply, type TownSupply } from '../town-supply';
import type { NeighbourId } from './rail-network';
import { GRAPH_STATIONS } from './station-graph';

function profile(id: NeighbourId, goods: TownSupply) {
  const place = GRAPH_STATIONS.find((s) => s.id === id)!;
  return { size: place.size, goods: townSupply(place.size, goods) };
}

export const regionalDemand = {
  grossstadt: profile('grossstadt', {
    Kartoffeln: 60,
    Mehl: 36,
    Seefisch: 24,
    Kohle: 240,
    Schnittholz: 30,
    Ziegel: 30,
    Stückgut: 48,
    Expressgut: 8,
  }),
  oststadt: profile('oststadt', {
    Kartoffeln: 24,
    Seefisch: 12,
    Mehl: 12,
    Kohle: 90,
    Schnittholz: 18,
    Schotter: 12,
    Stückgut: 24,
    Expressgut: 4,
  }),
  falkenried: profile('falkenried', FALKENRIED_SUPPLY),
  westhafen: profile('westhafen', WESTHAFEN_SUPPLY),
  lindenau: profile('lindenau', {
    Kartoffeln: 8,
    Mehl: 4,
    Kohle: 30,
    Ziegel: 9,
    Schnittholz: 6,
    Stückgut: 14,
  }),
  rosenburg: profile('rosenburg', {
    Seefisch: 4,
    Kartoffeln: 5,
    Mehl: 3,
    Kohle: 30,
    Schnittholz: 10,
    Ziegel: 5,
    Stückgut: 12,
    Expressgut: 2,
  }),
  eichenfeld: profile('eichenfeld', {
    Kartoffeln: 2,
    Mehl: 1,
    Kohle: 5,
    Schnittholz: 3,
    Stückgut: 2,
  }),
  kleinwalde: profile('kleinwalde', {
    Mehl: 2,
    Salz: 1,
    Kohle: 5,
    Ziegel: 3,
    Stückgut: 2,
  }),
} satisfies Record<NeighbourId, { size: TownSize; goods: TownSupply }>;
