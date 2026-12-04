/// <reference types="vite/client" />
import { T3 } from '../../src/rendering/t3-spec';
import { expect, it } from 'vitest';
import { VEHICLE_ART_LAYOUTS } from '../../src/rendering/vehicle-art-layout';
import { locomotiveClass } from '../../src/simulation/locomotive-classes';
import { wagonSpec } from '../../src/simulation/wagon-classes';

const scaled = import.meta.glob<string>(
  '../../src/rendering/assets/**/*@*x.webp',
  { eager: true, query: '?inline', import: 'default' },
);

function webpSize(dataUrl: string) {
  const b = Uint8Array.from(atob(dataUrl.split(',')[1]), (c) =>
    c.charCodeAt(0),
  );
  if (String.fromCharCode(...b.slice(12, 16)) === 'VP8 ')
    return {
      width: (b[26] | (b[27] << 8)) & 0x3fff,
      height: (b[28] | (b[29] << 8)) & 0x3fff,
    };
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
    if (/\/(platform-materials|track-materials|trees)\//.test(path)) continue;
    const scale = Number(/@([0-9.]+)x\.webp$/.exec(path)![1]);
    expect(scale, path).toBeGreaterThan(0.2);
    expect(scale, path).toBeLessThan(1);
  }
});

it('bemisst gemeinsam genutzte Bahnsteig- und Gleismaterialien bei 64 Pixeln pro Meter', () => {
  const tiles = Object.entries(scaled).filter(([p]) =>
    /\/(platform-materials|track-materials)\//.test(p),
  );
  expect(tiles).toHaveLength(9);
  for (const [path, data] of tiles) {
    const size = webpSize(data);
    expect(size, path).toEqual({ width: 2 * 64, height: 2 * 64 });
    const factor = Number(/@([0-9.]+)x\.webp$/.exec(path)![1]);
    expect(size.width / factor).toBe(1024);
    expect(size.height / factor).toBe(1024);
  }
});

it('begrenzt Fahrzeugbilder auf 70 Pixel pro Meter der kürzesten verwendeten Variante', () => {
  const lengths = {
    t3: T3.referenceLength,
    g8: locomotiveClass('Preußische G 8.1')!.length,
    t11: locomotiveClass('Preußische T 11')!.length,
    open: wagonSpec('Om · Offener Verbandswagen', false).length,
    g10: wagonSpec('G · Gedeckter Verbandswagen', true).length,
    b3: wagonSpec('Preußischer Abteilwagen · II. Klasse', true).length,
    c3: wagonSpec('Preußischer Abteilwagen · III. Klasse', true).length,
    d3: wagonSpec('Preußischer Abteilwagen · IV. Klasse', true).length,
  };
  for (const [key, layout] of Object.entries(VEHICLE_ART_LAYOUTS)) {
    const [path, data] = Object.entries(scaled).find(([p]) =>
      p.includes(`/${key}-top@`),
    )!;
    const factor = Number(/@([0-9.]+)x\.webp$/.exec(path)![1]);
    const length = lengths[key as keyof typeof lengths];
    const sourceWidth = key === 't3' ? 1775 : 2172;
    expect(webpSize(data).width, key).toBeLessThanOrEqual(
      Math.ceil(sourceWidth * factor),
    );
    expect(
      ((layout.frontBufferX - layout.rearBufferX) * factor) / length,
      key,
    ).toBeLessThanOrEqual(70);
  }
});

it('verwendet kleine Naturmaterialien statt fertiger Baum- oder Waldbilder', () => {
  const materials = Object.entries(scaled).filter(([p]) =>
    p.includes('/trees/'),
  );
  expect(materials).toHaveLength(9);
  for (const [path, data] of materials) {
    const size = webpSize(data);
    expect(size.width, path).toBeLessThanOrEqual(128);
    expect(size.height, path).toBeLessThanOrEqual(128);
    expect(path).not.toMatch(/-top@|-oblique@/);
  }
  for (const name of ['oak-bark-study', 'woodland-floor']) {
    const [, data] = materials.find(([p]) => p.includes(`/${name}@`))!;
    expect(webpSize(data)).toEqual({ width: 128, height: 128 });
  }
});
