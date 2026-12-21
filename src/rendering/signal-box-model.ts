import { roofRack } from './telegraph-rack';
import { bridgeBox } from './signal-box-bridge';
import { point, placeAssembly, transform } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box } from './platform-primitives';
import { buildingWallRing } from './building-masonry';
import { signalBoxLayout, signalBoxRoofLayout } from './signal-box-layout';
import type { SignalBoxVariant, SignalBoxLayout } from './signal-box-layout';
import { signalBoxFacades } from './signal-box-facades';
import { signalBoxStairs } from './signal-box-stairs';
import {
  tiledRoofSheets,
  tiledRoofCaps,
  tiledRoofChimney,
  roofDrainage,
} from './building-tiled-roof';

export function signalBoxParts(variant: SignalBoxVariant): Part[] {
  const d = signalBoxLayout(variant);
  if (d.bridge)
    return bridgeBox([...upperMasonry(d), ...signalBoxFacades(d), ...roof(d)]);
  return [
    {
      id: 'signal-box',
      origin: point(),
      shapes: [],
      anchors: {
        ground: point(),
        upperDoor: point(d.upperWidth / 2 + 0.05, -0.7, 3),
        lowerDoor: point(d.width / 3, d.depth / 2 + 0.2, 0.4),
        wireOutlet: point(0, -d.depth / 2 - 0.04, 0.18),
        selection: point(0, 0, 3),
      },
    },
    ...masonry(d),
    ...signalBoxFacades(d),
    signalBoxStairs(d),
    ...roof(d),
    ...(variant === 'telegraph'
      ? [{ ...roofRack(d, 1), parent: 'signal-box' }]
      : []),
  ];
}

function masonry(d: SignalBoxLayout): Part[] {
  return [
    part('foundation', [
      box(
        -d.width / 2 - 0.1,
        -d.depth / 2 - 0.1,
        0,
        d.width + 0.2,
        d.depth + 0.2,
        0.4,
        0xa39a84,
        'platformStone',
      ),
    ]),
    part(
      'lower-floor',
      buildingWallRing(d.width, d.depth, 0.4, 2.6, 0xa26b50, 'hutBrick'),
    ),
    ...upperMasonry(d),
  ];
}

function upperMasonry(d: SignalBoxLayout): Part[] {
  return [
    part(
      'upper-floor',
      buildingWallRing(
        d.upperWidth,
        d.upperDepth,
        3,
        2.8,
        0xdfd5b9,
        'hutPlaster',
      ),
    ),
    part(
      'floor-belt',
      buildingWallRing(
        d.upperWidth + 0.08,
        d.upperDepth + 0.08,
        2.92,
        0.15,
        0xa29170,
        'platformStone',
      ),
    ),
  ];
}

function roof(d: SignalBoxLayout): Part[] {
  const r = signalBoxRoofLayout(d);
  return [
    {
      ...part('roof', tiledRoofSheets(r)),
      anchors: {
        ridge: point(0, 0, r.eave + r.rise),
        eave: point(0, r.halfDepth, r.eave),
      },
    },
    part('ridge', tiledRoofCaps(r)),
    { ...part('chimney', tiledRoofChimney(r)), origin: point(-0.45, -0.55) },
    part('drainage', roofDrainage(r)),
  ];
}

const part = (id: string, shapes: Part['shapes']): Part => ({
  id: `signal-box:${id}`,
  parent: 'signal-box',
  origin: point(),
  shapes,
});

export function placedSignalBoxParts(variant: SignalBoxVariant, angle = 0) {
  return placeAssembly(
    { id: `signal-box:${variant}`, parts: signalBoxParts(variant) },
    {},
  ).map((p) => ({
    ...p,
    position: transform(p.position, point(), angle),
    angle: p.angle + angle,
  }));
}
