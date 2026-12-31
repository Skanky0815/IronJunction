import { masonryShapes } from './bay310-cargo';
import type { BulkLoad, LoadBed } from './cargo-bed';
import { bulkCargo, stackedLogs } from './cargo-loads';
import { OMK, omkPart } from './omk-geometry';

type CargoLoad = 'empty' | 'timber' | 'bricks' | 'tiles' | BulkLoad;

export const OMK_LOAD_BED: LoadBed = {
  halfLength: 3.23,
  halfWidth: 1.12,
  floor: 1.33,
  heapBase: OMK.wallTop - 0.24,
  clamp: { x: OMK.bodyLength / 2 - 0.16, y: OMK.innerWidth / 2 - 0.12 },
};

export function omkCargo(load: CargoLoad, fill = 1) {
  if (load === 'empty' || fill <= 0) return [];
  if (load === 'bricks' || load === 'tiles')
    return [
      omkPart('cargo:' + load, masonryShapes(load, fill, OMK_LOAD_BED.floor)),
    ];
  if (load === 'timber') return stackedLogs(OMK_LOAD_BED, fill, omkPart);
  return bulkCargo(OMK_LOAD_BED, load, fill, omkPart);
}
