import type { Commodity } from '../shared/types';

const BULK = new Set<Commodity>([
  'Kohle',
  'Schotter',
  'Eisenerz',
  'Kalkstein',
  'Gebrannter Kalk',
  'Ton',
  'Salz',
  'Zuckerrüben',
  'Rübenschnitzel',
]);

export function bulkGoods(commodity: Commodity) {
  return BULK.has(commodity);
}
