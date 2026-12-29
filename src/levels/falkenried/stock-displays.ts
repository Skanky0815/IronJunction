import { source, type StockDisplay } from '../stock-displays';

export const stockDisplays: StockDisplay[] = [
  {
    id: 'sawmill',
    building: 'sawmillBuilding',
    model: 'mill',
    logTrack: 'sawLogs',
    sources: [source('saw', 'Rundholz'), source('saw', 'Schnittholz')],
  },
  {
    id: 'sawmillSupplies',
    building: 'sawmillBuilding',
    model: 'supplies',
    sources: [source('saw', 'Stückgut')],
  },
  {
    id: 'quarry',
    building: 'quarryBuilding',
    model: 'gravel',
    sources: [source('mine', 'Schotter')],
  },
  {
    id: 'goodsShed',
    building: 'goodsShedBuilding',
    model: 'shed',
    sources: [
      source(
        'goodsShed',
        'Stückgut',
        'Expressgut',
        'Post',
        'Seefisch',
        'Kartoffeln',
      ),
    ],
  },
  {
    id: 'falkenried',
    model: 'ramp',
    sources: [
      { slot: 'bricks', ...source('freeRamp', 'Ziegel') },
      { slot: 'coal', ...source('freeRamp', 'Kohle') },
    ],
  },
];
