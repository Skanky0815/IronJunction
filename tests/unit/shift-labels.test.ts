import { signalName } from '../../src/shared/signal-labels';
import { switchLabel } from '../../src/shared/switch-labels';
import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import {
  declutter,
  equipmentNameplates,
} from '../../src/rendering/equipment-nameplates';
import {
  liftedGround,
  toScreen,
  toScreenAt,
} from '../../src/rendering/camera-transform';
import { trackNameplates } from '../../src/rendering/track-nameplates';

const view = (rotation: number, elevation: number) => ({
  scale: 3,
  tx: 40,
  ty: 20,
  rotation,
  elevation,
  squash: Math.sin(elevation),
});

describe('Shift-Beschriftungen', () => {
  it('names every interlocking signal and every switch like the interlocking', () => {
    const n = createWorld().network,
      plates = equipmentNameplates(n);
    const signals = n.signals.filter((s) => s.kind !== 'distant');
    expect(
      plates.filter((p) => p.kind === 'signal').map((p) => p.text),
    ).toEqual(signals.map((s) => signalName(n, s.id)));
    expect(
      plates.filter((p) => p.kind === 'switch').map((p) => p.text),
    ).toEqual(n.switches.map((s) => switchLabel(n, s.id)));
    expect(plates.map((p) => p.text)).toEqual(
      expect.arrayContaining(['N', 'Fo · Hs G', 'Fo · 1']),
    );
    for (const p of plates) expect(p.anchor.z).toBeGreaterThanOrEqual(0.5);
  });

  it('labels every marked loading site instead of the siding', () => {
    const n = createWorld().network,
      loading = equipmentNameplates(n).filter((p) => p.kind === 'loading');
    expect(loading.map((p) => p.id).sort()).toEqual(
      [
        'coal',
        'freeRamp',
        'goodsShed',
        'mine',
        'saw',
        'saw:boards',
        'sawLogs',
        'townCoal',
      ].sort(),
    );
    expect(loading.map((p) => p.text)).toContain('Ladestelle · Güterschuppen');
    expect(trackNameplates(n).some((p) => p.text.startsWith('Anschluss'))).toBe(
      false,
    );
  });

  it('lifts anchors towards the camera and keeps ground points in place', () => {
    for (const rotation of [0, Math.PI / 3, Math.PI])
      for (const elevation of [Math.PI / 2, 1, 0.7]) {
        const v = view(rotation, elevation),
          ground = { x: 12, y: -7 };
        expect(toScreenAt(v, { ...ground, z: 0 })).toEqual(toScreen(v, ground));
        const high = toScreenAt(v, { ...ground, z: 5 }),
          low = toScreenAt(v, { ...ground, z: 1 });
        if (elevation === Math.PI / 2) expect(high.y).toBeCloseTo(low.y, 6);
        else expect(high.y).toBeLessThan(low.y);
        expect(high.x).toBeCloseTo(low.x, 6);
      }
    const top = liftedGround(view(0, Math.PI / 2), { x: 1, y: 2, z: 9 });
    expect(top.x).toBeCloseTo(1, 9);
    expect(top.y).toBeCloseTo(2, 9);
  });

  it('pushes overlapping labels apart without moving free ones', () => {
    const spots = declutter([
      { x: 100, y: 50, w: 30 },
      { x: 105, y: 52, w: 30 },
      { x: 300, y: 50, w: 30 },
    ]);
    expect(spots[0]).toEqual({ x: 100, y: 50, w: 30 });
    expect(spots[1].y).toBeGreaterThanOrEqual(64);
    expect(spots[2]).toEqual({ x: 300, y: 50, w: 30 });
  });
});
