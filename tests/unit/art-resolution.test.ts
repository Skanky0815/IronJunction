/// <reference types="vite/client" />
import { expect, it } from 'vitest';
import { VEHICLE_ART_LAYOUTS } from '../../src/rendering/vehicle-art-layout';

const scaled = import.meta.glob<string>(
  '../../src/rendering/assets/**/*@*x.webp',
  { eager: true, query: '?inline', import: 'default' },
);

function webpSize(dataUrl: string) {
  const b = Uint8Array.from(atob(dataUrl.split(',')[1]), (c) =>
    c.charCodeAt(0),
  );
  expect(String.fromCharCode(...b.slice(12, 16))).toBe('VP8X');
  const u24 = (i: number) => b[i] | (b[i + 1] << 8) | (b[i + 2] << 16);
  return { width: 1 + u24(24), height: 1 + u24(27) };
}

function logicalSize(name: string) {
  const [path, data] = Object.entries(scaled).find(([p]) =>
    p.includes(`/${name}@`),
  )!;
  const scale = Number(/@([0-9.]+)x\.webp$/.exec(path)![1]);
  const { width, height } = webpSize(data);
  return { width: width / scale, height: height / scale };
}

it('hält die Fahrzeugausschnitte im Originalpixelraum der verkleinerten Bilder', () => {
  for (const [key, layout] of Object.entries(VEHICLE_ART_LAYOUTS)) {
    const size = logicalSize(`${key}-top`);
    expect(layout.frame.x + layout.frame.width, key).toBeLessThanOrEqual(
      size.width + 2,
    );
    expect(layout.frame.y + layout.frame.height, key).toBeLessThanOrEqual(
      size.height + 2,
    );
    expect(size.width, key).toBeGreaterThan(layout.frontBufferX);
  }
});

it('verkleinert Kartenbilder höchstens auf den beim stärksten Zoom nötigen Maßstab', () => {
  expect(Object.keys(scaled).length).toBeGreaterThanOrEqual(12);
  for (const path of Object.keys(scaled)) {
    const scale = Number(/@([0-9.]+)x\.webp$/.exec(path)![1]);
    expect(scale, path).toBeGreaterThan(0.2);
    expect(scale, path).toBeLessThan(1);
  }
});
