import { afterEach, describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { buildTestLevel } from '../../src/test-levels/levels';
import {
  JUMP_TARGETS,
  jumpView,
  modalOpen,
} from '../../src/ui/jump/jump-targets';
import { JUMP_ACTIONS } from '../../src/ui/jump/jump-actions';
import { ACTIONS } from '../../src/ui/keyboard/actions';
import { BROWSER_KEYS } from '../../src/ui/keyboard/keys';

afterEach(() => {
  document.body.innerHTML = '';
});

describe('Sprungziele', () => {
  it('kennt für jedes Ziel einen Kartenpunkt in Falkenried', () => {
    const { network } = createWorld();
    for (const t of JUMP_TARGETS) {
      const view = jumpView(network, t.id);
      expect(view, t.id).not.toBeNull();
      expect(Number.isFinite(view!.point.x)).toBe(true);
      expect(Number.isFinite(view!.point.y)).toBe(true);
    }
    expect(jumpView(network, 'station')!.scale).toBeLessThan(
      jumpView(network, 'Fw')!.scale,
    );
  });

  it('belegt die Ziffern ohne Konflikt mit anderen Kürzeln', () => {
    const keys = JUMP_ACTIONS.flatMap((a) => a.keys);
    expect(keys).toEqual(['1', '2', '3', '4', '5', '6', '7', '8', '9']);
    for (const key of keys) {
      expect(BROWSER_KEYS).not.toContain(key);
      expect(ACTIONS.filter((a) => a.keys.includes(key))).toHaveLength(1);
    }
  });

  it('springt nicht, solange ein Dialog offen ist', () => {
    expect(modalOpen()).toBe(false);
    const dialog = document.createElement('section');
    dialog.setAttribute('aria-modal', 'true');
    document.body.append(dialog);
    expect(modalOpen()).toBe(true);
    expect(JUMP_ACTIONS[0].run({} as never)).toBe(false);
  });

  it('lässt in Testebenen fehlende Ziele weg, statt abzustürzen', () => {
    const { network } = buildTestLevel('e2e-testgleis');
    for (const t of JUMP_TARGETS)
      expect(() => jumpView(network, t.id)).not.toThrow();
    expect(jumpView(network, 'Fw')).toBeNull();
  });
});
