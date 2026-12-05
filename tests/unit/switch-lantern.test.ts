import { slipSwitchIds } from '../../src/rendering/tracks/slip/slip-map-frame';
import { describe, expect, it } from 'vitest';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { createWorld } from '../../src/simulation/world';
import { outward } from '../../src/simulation/trackwork';
import { switchLanternPlacement } from '../../src/rendering/switch-lantern-placement';
import {
  lanternMotion,
  advanceLantern,
} from '../../src/rendering/switch-lantern-motion';
import { switchLanternFront } from '../../src/rendering/switch-lantern-front';
import {
  lanternAngle,
  LANTERN_DURATION,
  switchLanternParts,
} from '../../src/rendering/switch-lantern-model';

describe('modulare Weichenlaterne', () => {
  it('richtet an jeder Kartenweiche die Vorderseite zur Spitze und den Pfeil zum wirklichen Abzweig aus', () => {
    const n = createWorld().network,
      slips = slipSwitchIds(n);
    for (const sw of n.switches.filter((x) => !slips.has(x.id))) {
      const p = switchLanternPlacement(n, sw);
      const straight = outward(n.edges[sw.branches[0]], sw.nodeId, 10);
      const branch = outward(n.edges[sw.branches[1]], sw.nodeId, 10);
      const t = outward(n.edges[sw.branches[0]], sw.nodeId, 0).angle;
      const front = { x: -Math.sin(p.yaw), y: Math.cos(p.yaw) };
      expect(front.x * Math.cos(t) + front.y * Math.sin(t), sw.id).toBeCloseTo(
        -1,
      );
      const arrow = {
        x: p.side * Math.cos(p.yaw),
        y: p.side * Math.sin(p.yaw),
      };
      expect(
        arrow.x * (branch.x - straight.x) + arrow.y * (branch.y - straight.y),
        sw.id,
      ).toBeGreaterThan(0);
    }
  });
  it('beginnt eine Gegenbewegung am aktuellen Winkel und rastet bei Pause in die bestätigte Stellung ein', () => {
    const m = lanternMotion(-1, false);
    for (let i = 0; i < 3; i++) advanceLantern(m, -1, true, 0.1);
    const before = m.angle;
    expect(before).toBeLessThan(0);
    advanceLantern(m, -1, false, 0);
    expect(m.angle).toBe(before);
    advanceLantern(m, -1, true, 0, true);
    expect(m.angle).toBe(-Math.PI / 2);
  });
  it('liefert endliche frontale Handbuchflächen für beide Bauarten und Gegenansichten', () => {
    for (const side of [-1, 1] as const)
      for (const branch of [false, true])
        for (const rear of [false, true]) {
          const polygons = switchLanternFront(side, branch, rear);
          expect(polygons.length).toBeGreaterThan(10);
          expect(polygons.every((p) => p.points.every(Number.isFinite))).toBe(
            true,
          );
        }
  });
  it('dreht beide Bauarten genau eine Vierteldrehung und kehrt zurück', () => {
    for (const side of [-1, 1] as const) {
      expect(lanternAngle(side, true, 0)).toBe(0);
      expect(lanternAngle(side, true, LANTERN_DURATION)).toBe(
        (side * Math.PI) / 2,
      );
      expect(lanternAngle(side, false, 0)).toBe((side * Math.PI) / 2);
      expect(lanternAngle(side, false, LANTERN_DURATION)).toBe(0);
      expect(lanternAngle(side, true, null)).toBe((side * Math.PI) / 2);
    }
  });
  it('zeigt in Abzweigstellung den Pfeil vorne und die Scheibe hinten', () => {
    for (const side of [-1, 1] as const) {
      const parts = switchLanternParts(side, (side * Math.PI) / 2);
      const arrow = parts.find((p) => p.id === 'lantern-face-branch')!;
      const circle = parts.find((p) => p.id === 'lantern-face-trailing')!;
      expect(Math.cos(arrow.angle)).toBeCloseTo(1);
      expect(Math.cos(circle.angle)).toBeCloseTo(-1);
      expect(assemblyAnchor(parts, arrow.id, 'face')!.y).toBeGreaterThan(0);
      expect(assemblyAnchor(parts, circle.id, 'face')!.y).toBeLessThan(0);
    }
  });
  it('hält Drehachse und Fuß bei Bewegung und gemeinsamer Objektdrehung fest', () => {
    for (const side of [-1, 1] as const)
      for (const yaw of [0, Math.PI / 3, Math.PI]) {
        const fixed = switchLanternParts(side, 0, yaw);
        for (const angle of [(side * Math.PI) / 4, (side * Math.PI) / 2]) {
          const moving = switchLanternParts(side, angle, yaw);
          expect(moving.find((p) => p.id === 'lantern-support')).toEqual(
            fixed.find((p) => p.id === 'lantern-support'),
          );
          expect(moving.find((p) => p.id === 'lantern-head')!.position).toEqual(
            assemblyAnchor(moving, 'switch-lantern', 'pivot'),
          );
        }
      }
  });
});
