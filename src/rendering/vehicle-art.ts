import {
  Assets,
  Container,
  Graphics,
  Rectangle,
  Sprite,
  Texture,
} from 'pixi.js';
import type { Vehicle } from '../shared/types';
import {
  artPlacement,
  vehicleArtKey,
  VEHICLE_ART_LAYOUTS,
} from './vehicle-art-layout';
import type { ArtworkPose, VehicleArtKey } from './vehicle-art-layout';

export type VehicleArtwork = Record<VehicleArtKey, Texture>;
let pending: Promise<VehicleArtwork | null> | undefined;

export function loadVehicleArtwork(): Promise<VehicleArtwork | null> {
  pending ??= (async () => {
    const urls: Record<VehicleArtKey, string> = {
      g8: new URL('./assets/g8-top.png', import.meta.url).href,
      t11: new URL('./assets/t11-top.png', import.meta.url).href,
      b3: new URL('./assets/b3-top.png', import.meta.url).href,
      c3: new URL('./assets/c3-top.png', import.meta.url).href,
      d3: new URL('./assets/d3-top.png', import.meta.url).href,
      t3: new URL('./assets/t3-top.png', import.meta.url).href,
      open: new URL('./assets/open-top.png', import.meta.url).href,
      g10: new URL('./assets/g10-top.png', import.meta.url).href,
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

export function drawVehicleArtwork(
  vehicle: Vehicle,
  selected: boolean,
  artwork: VehicleArtwork | null,
  coupling: Pick<ArtworkPose, 'frontExtension' | 'rearExtension'> = {},
): Container | null {
  const key = vehicleArtKey(vehicle);
  if (!key || !artwork) return null;
  const layout = VEHICLE_ART_LAYOUTS[key],
    placement = artPlacement(
      layout,
      vehicle.length,
      coupling.frontExtension,
      coupling.rearExtension,
    );
  const car = new Container();
  if (selected) {
    car.addChild(
      new Graphics()
        .roundRect(
          -vehicle.length / 2 - 0.6,
          -2.05,
          vehicle.length + 1.2,
          4.1,
          0.5,
        )
        .stroke({ color: 0xf6d67c, width: 0.3 }),
    );
  }
  const sprite = new Sprite(artwork[key]);
  sprite.anchor.set(placement.anchor.x, placement.anchor.y);
  sprite.scale.set(placement.scale * placement.stretchX, placement.scale);
  sprite.position.x = placement.offsetX;
  sprite.position.y = placement.visualOffsetY;
  car.addChild(sprite);
  if (
    key === 'open' &&
    vehicle.load > 0 &&
    vehicle.capacity > 0 &&
    layout.interior
  ) {
    const inside = layout.interior;
    const topLeft = artPlacement(layout, vehicle.length).toLocal(inside);
    const width = inside.width * placement.scale,
      height = inside.height * placement.scale;
    const amount = Math.sqrt(
      Math.min(1, Math.max(0, vehicle.load / vehicle.capacity)),
    );
    const w = width * amount,
      h = height * amount;
    const x = topLeft.x + (width - w) / 2,
      y = topLeft.y + (height - h) / 2;
    const coal = /kohle/i.test(vehicle.cargo),
      beets = /rüben/i.test(vehicle.cargo);
    const cargo = new Graphics();
    cargo
      .roundRect(x, y, w, h, Math.min(0.13, h / 4))
      .fill(coal ? 0x343b3d : beets ? 0xb9ac85 : 0x9b9d92);
    // Stable grain pattern, bounded by the measured inner floor aperture.
    for (let row = 0; row < 7; row++)
      for (let col = 0; col < 28; col++) {
        const hash = ((col * 37 + row * 73) % 97) / 97;
        const r = Math.min(0.04 + hash * 0.035, w / 75, h / 18);
        const px = x + (w * (col + 0.5)) / 28,
          py = y + (h * (row + 0.5)) / 7;
        cargo
          .ellipse(px, py, beets ? r * 1.4 : r, r)
          .fill(
            coal
              ? hash > 0.5
                ? 0x535d61
                : 0x252b2e
              : beets
                ? hash > 0.5
                  ? 0xe0cda0
                  : 0xa99974
                : hash > 0.5
                  ? 0xbcc0af
                  : 0x7d847b,
          );
      }
    cargo.scale.x = placement.stretchX;
    cargo.position.x = placement.offsetX;
    cargo.position.y = placement.visualOffsetY;
    car.addChild(cargo);
  }
  return car;
}
