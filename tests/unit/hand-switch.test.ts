import { describe, expect, it, vi } from 'vitest';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { switchLanternParts } from '../../src/rendering/switch-lantern-model';
import {
  handSwitchHandles,
  containsHandSwitch,
} from '../../src/rendering/hand-switch-hit';
import { clickHandSwitch } from '../../src/rendering/world-view-hand-switch-pointer';
import { switchLanternPlacement } from '../../src/rendering/switch-lantern-placement';
import type { WorldContext } from '../../src/rendering/world-view-types';
import { createWorld } from '../../src/simulation/world';

describe('örtlicher Handstellbock', () => {
  it('hält Griff und Gegengewicht starr an derselben Achse in beiden Einbaulagen', () => {
    for (const handSide of [-1, 1] as const)
      for (const progress of [0, 0.25, 0.5, 0.75, 1]) {
        const parts = switchLanternParts(
          1,
          (progress * Math.PI) / 2,
          Math.PI / 3,
          handSide,
        );
        const pivot = assemblyAnchor(parts, 'hand-switch-bock', 'pivot')!;
        for (const [anchor, length] of [
          ['handle', 0.86],
          ['weight', 0.53],
        ] as const) {
          const p = assemblyAnchor(parts, 'hand-switch-lever', anchor)!;
          expect(
            Math.hypot(p.x - pivot.x, p.y - pivot.y, p.z - pivot.z),
          ).toBeCloseTo(length);
        }
      }
  });
  it('trifft Griff und Gewicht auch während der Bewegung und lässt die Laterne als Auswahlziel frei', () => {
    for (const yaw of [0, Math.PI / 2, Math.PI])
      for (const angle of [0, Math.PI / 4, Math.PI / 2]) {
        const handles = handSwitchHandles(1, angle, yaw, 1);
        expect(containsHandSwitch(handles.handle, handles, 32)).toBe(true);
        expect(containsHandSwitch(handles.weight, handles, 32)).toBe(true);
        expect(containsHandSwitch({ x: 0, y: -0.42 * 0.55 }, handles, 32)).toBe(
          false,
        );
      }
  });
  it('sendet beim direkten Klick denselben Weichenbefehl und ändert den Zustand erst im Worker', () => {
    const state = createWorld(),
      onCommand = vi.fn(),
      onSelect = vi.fn();
    const ctx = {
      props: { current: { state, mode: 'select', onCommand, onSelect } },
    } as unknown as WorldContext;
    const sw = state.network.switches.find((s) => s.hand)!;
    const p = switchLanternPlacement(state.network, sw);
    const h = handSwitchHandles(
      p.side,
      p.branch ? (p.side * Math.PI) / 2 : 0,
      p.yaw,
      p.handSide,
    ).weight;
    const target = { x: p.ground.x + h.x, y: p.ground.y + h.y };
    const active = sw.active;
    expect(clickHandSwitch(ctx, target, 32)).toBe(true);
    expect(onCommand).toHaveBeenCalledWith({ type: 'switch', switchId: sw.id });
    expect(sw.active).toBe(active);
    onCommand.mockClear();
    ctx.props.current.mode = 'route';
    expect(clickHandSwitch(ctx, target, 32)).toBe(false);
    expect(onCommand).not.toHaveBeenCalled();
  });
});
