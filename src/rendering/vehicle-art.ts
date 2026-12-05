import { VEHICLE_SELECTION_COLOR } from './vehicle-selection';
import { serviceHatches } from './service-hatches';
import {
  Assets,
  Container,
  Graphics,
  Rectangle,
  Sprite,
  Texture,
} from 'pixi.js';
import type { Vehicle } from '../shared/types';
import { drawBrakeCab, hasDrawnBrakeCab } from './brake-cab';
import { weatheringTint } from './vehicle-weathering';
import {
  artPlacement,
  artShowsBrakeCab,
  vehicleArtKey,
  VEHICLE_ART_LAYOUTS,
} from './vehicle-art-layout';
import type { VehicleArtKey, VehicleArtLayout } from './vehicle-art-layout';

export type VehicleArtwork = Record<VehicleArtKey, Texture>;
let pending: Promise<VehicleArtwork | null> | undefined;

export function loadVehicleArtwork(): Promise<VehicleArtwork | null> {
  pending ??= (async () => {
    const urls: Record<VehicleArtKey, string> = {
      g8: new URL('./assets/g8-top@0.647x.webp', import.meta.url).href,
      t11: new URL('./assets/t11-top@0.422x.webp', import.meta.url).href,
      b3: new URL('./assets/b3-top@0.421x.webp', import.meta.url).href,
      c3: new URL('./assets/c3-top@0.398x.webp', import.meta.url).href,
      d3: new URL('./assets/d3-top@0.422x.webp', import.meta.url).href,
      t3: new URL('./assets/t3-top@0.391x.webp', import.meta.url).href,
      open: new URL('./assets/open-top@0.32x.webp', import.meta.url).href,
      g10: new URL('./assets/g10-top@0.329x.webp', import.meta.url).href,
    };
    const entries = await Promise.all(
      (Object.keys(urls) as VehicleArtKey[]).map(async (key) => {
        const loaded = await Assets.load<Texture>(urls[key]);
        loaded.source.style.scaleMode = 'linear';
        const f = VEHICLE_ART_LAYOUTS[key].frame;
        return [
          key,
          new Texture({
            source: loaded.source,
            frame: new Rectangle(f.x, f.y, f.width, f.height),
          }),
        ] as const;
      }),
    );
    return Object.fromEntries(entries) as VehicleArtwork;
  })().catch(() => null);
  return pending;
}

type ArtPlacement = ReturnType<typeof artPlacement>;
type CargoArea = { x: number; y: number; w: number; h: number };

export function drawVehicleArtwork(
  vehicle: Vehicle,
  selected: boolean,
  artwork: VehicleArtwork | null,
): Container | null {
  const key = vehicleArtKey(vehicle);
  if (!key || !artwork) return null;
  const layout = VEHICLE_ART_LAYOUTS[key],
    placement = artPlacement(layout, vehicle.length);
  const car = new Container();
  if (selected) car.addChild(selectionFrame(vehicle.length));
  car.addChild(placedSprite(artwork[key], placement, vehicle.weathering));
  car.addChild(serviceHatches(vehicle));
  if (
    key === 'open' &&
    vehicle.load > 0 &&
    vehicle.capacity > 0 &&
    layout.interior
  )
    car.addChild(drawCargo(vehicle, layout, placement));
  if (hasDrawnBrakeCab(vehicle) && !artShowsBrakeCab(key))
    car.addChild(drawBrakeCab(vehicle.length, cabExtent(layout, placement)));
  return car;
}

function cabExtent(layout: VehicleArtLayout, placement: ArtPlacement) {
  const { y, height } = layout.frame;
  const at = (py: number) =>
    (py - layout.centerY) * placement.scale + placement.visualOffsetY;
  return { top: at(y), bottom: at(y + height * 0.9) };
}

function placedSprite(
  texture: Texture,
  placement: ArtPlacement,
  weathering: number,
) {
  const sprite = new Sprite(texture);
  sprite.tint = weatheringTint(weathering);
  sprite.anchor.set(placement.anchor.x, placement.anchor.y);
  sprite.scale.set(placement.scale);
  sprite.position.y = placement.visualOffsetY;
  return sprite;
}

function selectionFrame(length: number) {
  return new Graphics()
    .roundRect(-length / 2 - 0.6, -2.05, length + 1.2, 4.1, 0.5)
    .stroke({ color: VEHICLE_SELECTION_COLOR, width: 0.3 });
}

function cargoArea(
  vehicle: Vehicle,
  layout: VehicleArtLayout,
  placement: ArtPlacement,
): CargoArea {
  const inside = layout.interior!;
  const topLeft = artPlacement(layout, vehicle.length).toLocal(inside);
  const width = inside.width * placement.scale,
    height = inside.height * placement.scale;
  const amount = Math.sqrt(
    Math.min(1, Math.max(0, vehicle.load / vehicle.capacity)),
  );
  const w = width * amount,
    h = height * amount;
  return {
    x: topLeft.x + (width - w) / 2,
    y: topLeft.y + (height - h) / 2,
    w,
    h,
  };
}

function drawCargo(
  vehicle: Vehicle,
  layout: VehicleArtLayout,
  placement: ArtPlacement,
) {
  const area = cargoArea(vehicle, layout, placement);
  const coal = /kohle/i.test(vehicle.cargo),
    beets = /rüben/i.test(vehicle.cargo),
    stone = /schotter|kies/i.test(vehicle.cargo);
  const cargo = new Graphics();
  cargo
    .roundRect(area.x, area.y, area.w, area.h, Math.min(0.13, area.h / 4))
    .fill(coal ? 0x343b3d : beets ? 0xb9ac85 : stone ? 0x858b90 : 0x9b9d92);
  drawCargoGrains(cargo, area, coal, beets, stone);
  cargo.position.y = placement.visualOffsetY;
  return cargo;
}

function grainColor(
  hash: number,
  coal: boolean,
  beets: boolean,
  stone: boolean,
) {
  if (stone) return hash > 0.5 ? 0xa2adb7 : 0x68737e;
  if (coal) return hash > 0.5 ? 0x535d61 : 0x252b2e;
  if (beets) return hash > 0.5 ? 0xe0cda0 : 0xa99974;
  return hash > 0.5 ? 0xbcc0af : 0x7d847b;
}

function drawCargoGrains(
  cargo: Graphics,
  { x, y, w, h }: CargoArea,
  coal: boolean,
  beets: boolean,
  stone: boolean,
) {
  for (let row = 0; row < 7; row++)
    for (let col = 0; col < 28; col++) {
      const hash = ((col * 37 + row * 73) % 97) / 97;
      const r = Math.min(0.04 + hash * 0.035, w / 75, h / 18);
      const px = x + (w * (col + 0.5)) / 28,
        py = y + (h * (row + 0.5)) / 7;
      cargo
        .ellipse(px, py, beets ? r * 1.4 : r, r)
        .fill(grainColor(hash, coal, beets, stone));
    }
}
