import { Container } from '../rendering/scene';
import { ModelLayer } from '../rendering/model-layer';
import {
  placeAssembly,
  point,
  transform,
  type Part,
} from '../rendering/modular/assembly';
import { paintAssemblyParts } from '../rendering/modular/drawing';
import { goodsShedStockPart, freeRamp } from '../rendering/village-goods-shed';
import {
  freeRampShapes,
  freeRampStock,
  rampEndWall,
} from '../rendering/village-goods-ramp';
import { gravelStockParts } from '../rendering/quarry-plant-model';
import { bunkerParts } from '../rendering/coal-bunker-model';
import { sawmillYard } from '../rendering/sawmill-yard';
import { STOCK_STEPS } from '../rendering/stock-levels';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset } from './asset-lab-state';
import type { LabView } from './asset-lab-drawing';

const variants = {
  logs: 'Sägewerk · Polter',
  boards: 'Sägewerk · Schnittholz',
  gravel: 'Schotterwerk · Halde',
  coal: 'Bw · Kohlebansen',
  kwRamp: 'Kleinwalde · Laderampe',
  ramp: 'Güterschuppen · Freirampe',
};

export function goodsCatalogue(): Record<string, Definition> {
  return Object.fromEntries(
    Object.entries(variants).map(([variant, label]) => [
      'goods:' + variant,
      {
        label,
        prefix: 'LA',
        category: 'scenery',
        object: { type: 'goods', variant },
      },
    ]),
  );
}

function kleinwaldeRamp(): Part[] {
  const span = { ...freeRamp(), x0: -15 };
  const levels = {
    freight: STOCK_STEPS,
    potatoes: STOCK_STEPS,
    grain: STOCK_STEPS,
  };
  return [
    {
      id: 'kw-ramp',
      origin: point(),
      shapes: [...freeRampShapes(span), ...rampEndWall(span)],
    },
    {
      id: 'kw-stock',
      origin: point(),
      parent: 'kw-ramp',
      shapes: freeRampStock(span, levels),
    },
  ];
}

function stock(variant: string): Part[] {
  if (variant === 'kwRamp') return kleinwaldeRamp();
  if (variant === 'coal')
    return bunkerParts(1)
      .filter((p) => ['bansen', 'coal-stock'].includes(p.id))
      .map((p) => (p.parent ? p : { ...p, origin: point(4.5, 4) }));
  if (variant === 'ramp')
    return [
      {
        id: 'house',
        origin: point(-30, -2),
        shapes: freeRampShapes(freeRamp()),
      },
      goodsShedStockPart(STOCK_STEPS),
    ];
  const p =
    variant === 'gravel'
      ? gravelStockParts(STOCK_STEPS)[0]
      : sawmillYard().find((p) => p.id === 'sawmill:storage:' + variant)!;
  return [{ ...p, origin: point(), parent: undefined }];
}

export function drawGoods(view: LabView, variant: string, angle: number) {
  const object = new Container();
  const parts = placeAssembly({ id: 'goods', parts: stock(variant) }, {}).map(
    (p) => ({
      ...p,
      position: transform(p.position, point(), angle),
      angle: p.angle + angle,
    }),
  );
  for (const layer of variant === 'ramp' || variant === 'kwRamp'
    ? parts.map((p) => [p])
    : [parts]) {
    const g = new ModelLayer();
    paintAssemblyParts(
      g,
      layer,
      true,
      { ...view.coalMaterials, ...view.platformMaterials },
      true,
      false,
    );
    object.addChild(g);
  }
  return object;
}

const item = (
  id: string,
  kind: string,
  x: number,
  y: number,
  angle = 0,
): LabAsset => ({ id, kind, x, y, angle });
const scenes: Record<string, LabAsset[]> = {
  waren: [
    item('SW', 'signal-box:standard', -15, -5),
    item('P', 'goods:logs', -3, -6, Math.PI / 7),
    item('B', 'goods:boards', 10, -6),
    item('O', 'omk-model:platformTimber', -15, 2),
    item('R', 'sml:plain:logs', 0, 2, Math.PI + 0.23),
    item('S', 'sml:cab:boards', 15, 2),
    item('G', 'g10-model:boards', -8, 10),
    item('M', 'gml:plain:boards', 8, 10, Math.PI),
  ],
  'waren-schuettgut': [
    item('SW', 'signal-box:standard', 0, -5),
    item('K', 'goods:coal', -14, -5),
    item('H', 'goods:gravel', 14, -5),
    item('O', 'omk-model:cabCoal', -14, 6),
    item('E', 'omk-model:platform', 0, 6),
    item('S', 'omk-model:platformGravel', 14, 6, Math.PI),
  ],
  'waren-kleinwalde': [
    item('SW', 'signal-box:standard', -20, 0),
    item('L', 'goods:kwRamp', 7, 0),
  ],
  'waren-rampe': [
    item('SW', 'signal-box:standard', -19, -4),
    item('L', 'goods:ramp', 5, -4),
    item('G', 'g10-model:open', -15, 6),
    item('M', 'gml:plain:loaded', 0, 6, Math.PI),
    item('E', 'g10-model:plain', 15, 6),
  ],
};

export const goodsSetup = () => {
  const key =
    typeof location === 'undefined'
      ? ''
      : (new URLSearchParams(location.search).get('setup') ?? '');
  return Object.hasOwn(scenes, key) ? key : null;
};
export const goodsDefaults = (key: string) =>
  scenes[key].map((a) => ({ ...a }));
