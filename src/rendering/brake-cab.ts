import { Graphics } from 'pixi.js';
import type { Vehicle } from '../shared/types';

const CAB_DEPTH = 1.25;

export type CabExtent = { top: number; bottom: number };

const TOP_DOWN: CabExtent = { top: -1.25, bottom: 1.25 };

export function hasDrawnBrakeCab(v: Pick<Vehicle, 'kind' | 'brakeCab'>) {
  return v.kind === 'wagon' && v.brakeCab;
}

export function drawBrakeCab(length: number, extent = TOP_DOWN) {
  const cab = new Graphics();
  const x = -length / 2 + 0.1;
  const height = extent.bottom - extent.top;
  const wall = extent === TOP_DOWN ? 0 : height * 0.32;
  cab
    .roundRect(x, extent.top, CAB_DEPTH, height, 0.1)
    .fill(0x5a4632)
    .stroke({ color: 0x2b241b, width: 0.08 });
  cab
    .roundRect(
      x + 0.08,
      extent.top + 0.08,
      CAB_DEPTH - 0.16,
      height - wall - 0.16,
      0.08,
    )
    .fill(0x6d6a5f);
  cab
    .moveTo(x + CAB_DEPTH / 2, extent.top + 0.1)
    .lineTo(x + CAB_DEPTH / 2, extent.bottom - wall - 0.1)
    .stroke({ color: 0x8f8b7c, width: 0.07 });
  if (wall > 0)
    cab
      .rect(x + 0.35, extent.bottom - wall + 0.12, CAB_DEPTH - 0.7, wall * 0.4)
      .fill(0x2b2f2a);
  return cab;
}
