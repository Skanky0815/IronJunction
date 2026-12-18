import { steelArch, steelTruss } from './westhafen-steel-arch';
import { washHouse } from './westhafen-wash-house';
import { washingParts } from './westhafen-cleaning';
import { scissorsStudy, stationDiamondStudy } from './tracks/slip/scissors';
import { lampPart } from './platform-furniture';
import { millParts, landingParts } from './westhafen-mill';
import { steamerParts, tugParts } from './westhafen-ships';
import {
  loadingCrane,
  quayFenders,
  moorings,
  ripples,
  slingParts,
} from './westhafen-wharf';
import { createLegends, SIGN_BIAS } from './lettering/lettering';
import type { MaterialPalette } from './coal-materials';
import { ModelLayer } from './model-layer';
import { paintAssemblyParts } from './modular/drawing';
import { cooperage, dray, porters, timberStack } from './westhafen-freight';
import {
  placeAssembly,
  transform,
  point,
  HEIGHT_SLANT,
} from './modular/assembly';
import {
  westhafenCargoParts,
  westhafenShelterParts,
  westhafenWarehouseParts,
} from './westhafen-loading-model';
import { westhafenBargeParts } from './westhafen-barge-model';
import {
  westhafenPortalParts,
  westhafenRoadParts,
} from './westhafen-underpass';

import { accessGates, liftAccessGate } from './westhafen-gates';
import { accessParts } from './westhafen-access';

import { postOffice } from './westhafen-post';
import { terminusParts } from './westhafen-station';
import { marketParts, kioskParts, fountainParts } from './westhafen-market';
import { squareParts } from './westhafen-square';

import { stairParts } from './westhafen-stairs';
import { hallParts } from './westhafen-hall';
import {
  firstFurniture,
  hallFurniture,
  hallSigns,
  concourseParts,
} from './westhafen-platforms';

import { conveyor } from './westhafen-conveyor';
import { grabParts, grabFrame } from './westhafen-grab';
import { coalLoading } from './westhafen-coal';
const MODELS = {
  steelArch,
  steelTruss,
  washing: washingParts,
  washHouse,
  scissorsStudy,
  stationDiamondStudy,
  coalLoading,
  conveyor,
  concourse: concourseParts,
  throughHall: () => [...hallParts(), ...firstFurniture()],
  hall: hallFurniture,
  stairs: stairParts,
  reception: terminusParts,
  square: squareParts,
  market: marketParts,
  post: postOffice,
  parcelDock: () => westhafenShelterParts(21),
  kiosk: kioskParts,
  fountain: fountainParts,
  access: accessParts,
  row: () => westhafenWarehouseParts(true, 364),
  gallery: () => westhafenShelterParts(340),
  warehouse: westhafenWarehouseParts,
  loft: () => westhafenWarehouseParts(true),
  casks: cooperage,
  dray,
  boards: timberStack,
  fish: () => porters('fish'),
  handlers: () => porters('crates'),
  shelter: westhafenShelterParts,
  cargo: westhafenCargoParts,
  mill: millParts,
  wharfLamp: () => [lampPart(false)],
  landing: landingParts,
  grain: () => westhafenBargeParts(true),
  grainLines: () => moorings(8, 4.3, 0.96, 5),
  barge: westhafenBargeParts,
  steamer: steamerParts,
  tug: tugParts,
  craneWest: () => loadingCrane(2.38),
  craneEast: () => loadingCrane(-2.38),
  sling: slingParts,
  fenders: quayFenders,
  bargeLines: () => moorings(8, 6.8, 0.96, 10),
  shipLines: () => moorings(21, 4.5, 2.55, 30),
  ripples,
  portal: westhafenPortalParts,
  street: westhafenRoadParts,
};

export type WesthafenModel = keyof typeof MODELS;

export function createWesthafenModel(
  variant: WesthafenModel,
  materials: MaterialPalette,
  angle = 0,
  preview = false,
) {
  const layer = new ModelLayer();
  const model = MODELS[variant]();
  if (preview && variant === 'coalLoading')
    model.push(...grabParts(grabFrame(11, 0)));
  const placed = placeAssembly({ id: variant, parts: model }, {});
  if (preview && variant === 'access')
    placed.push(...accessGates(0.55).map(liftAccessGate));
  const parts = placed.map((part) => ({
    ...part,
    position: transform(part.position, point(), angle),
    angle: part.angle + angle,
  }));
  paintAssemblyParts(layer, parts, true, materials, true, false);
  if (variant === 'hall' || variant === 'throughHall')
    hallSigns(layer, angle, variant === 'throughHall');
  if (variant === 'post' || variant === 'washHouse')
    serviceSigns(layer, angle, variant === 'post');
  if (variant === 'kiosk') kioskSigns(layer, angle);
  if (variant === 'reception') stationSigns(layer, angle);
  return layer;
}

const stationTitle = {
  text: 'WESTHAFEN',
  font: 'bold' as const,
  letterSpacing: 2,
  anchor: [0.5, 0.5] as [number, number],
};
function stationSigns(layer: ModelLayer, angle: number) {
  const legends = createLegends(layer);
  legends.add(
    { ...stationTitle, fill: 0xffe9ba },
    {
      anchor: point(0, -9.87, 3.48),
      along: Math.PI,
      kx: 0.024,
      kz: 0.016 / HEIGHT_SLANT,
      bias: SIGN_BIAS,
    },
  );
  const sign = (x: number, y: number, along: number) =>
    legends.add(
      { ...stationTitle, fill: 0x303f39 },
      {
        anchor: point(x, y, 3.31),
        along,
        kx: 0.012,
        kz: 0.0075 / HEIGHT_SLANT,
        bias: SIGN_BIAS,
      },
    );
  for (const s of [-1, 1]) {
    sign(s * 4.2, 36, (-s * Math.PI) / 2);
    sign(s * 22, -4.2, Math.PI);
    sign(s * 22, 4.2, 0);
  }
  legends.mount(angle);
}

function kioskSigns(layer: ModelLayer, angle: number) {
  const legends = createLegends(layer);
  for (const side of [-1, 1]) {
    legends.add(
      {
        ...stationTitle,
        text: side > 0 ? 'ZEITUNGEN' : 'BÜCHER',
        fill: 0x263e34,
      },
      {
        anchor: point(0, side * 1.325, 2.6),
        along: side > 0 ? 0 : Math.PI,
        kx: 0.009,
        kz: 0.008 / HEIGHT_SLANT,
        bias: SIGN_BIAS,
      },
    );
  }
  legends.mount(angle);
}

function serviceSigns(layer: ModelLayer, angle: number, post: boolean) {
  const legends = createLegends(layer);
  for (const side of [-1, 1]) {
    legends.add(
      {
        ...stationTitle,
        text: post ? 'BAHNPOST' : 'WAGENREINIGUNG',
        fill: 0x263e34,
      },
      {
        anchor: post
          ? point(-4.5, side * 4.2, 3.31)
          : point(0, side * 2.15, 3.18),
        along: side > 0 ? 0 : Math.PI,
        kx: post ? 0.012 : 0.01,
        kz: 0.0075 / HEIGHT_SLANT,
        bias: SIGN_BIAS,
      },
    );
  }
  legends.mount(angle);
}
