import { Container } from '../../src/rendering/scene';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createCoaling } from '../../src/rendering/world-view-coal';
import { coalCraneFrame } from '../../src/rendering/coal-crane-state';
import { paintCoalInstallation } from '../../src/rendering/coal-bunker-drawing';
import { coalTimeline } from '../../src/rendering/coal-bunker-state';
import type { WorldContext } from '../../src/rendering/world-view-types';
import type { GameState } from '../../src/shared/types';

vi.mock('../../src/rendering/coal-bunker-drawing', () => ({
  paintCoalInstallation: vi.fn(),
}));
vi.mock('../../src/rendering/coal-crane-state', () => ({
  coalCraneFrame: vi.fn(),
}));
vi.mock('../../src/simulation/coal-sites', () => ({
  coalCraneSites: () => [
    {
      ground: { x: 100, y: 100 },
      restAngle: Math.PI,
      bunkerOffset: { x: -1, y: 1.5 },
    },
  ],
}));
vi.mock('../../src/rendering/ground-fringe', () => ({
  coalGround: () => new Container(),
}));

function fixture(driving = false) {
  const world = new Container(),
    dynamic = new Container();
  world.addChild(dynamic);
  const element = { dataset: {}, clientWidth: 800, clientHeight: 600 };
  const ctx = {
    props: {
      current: { cabLook: driving ? { side: 0, yaw: 0, pitch: 0 } : null },
    },
    element,
    layers: { world, dynamic },
    artwork: { coal: {} },
  } as unknown as WorldContext;
  return {
    update: createCoaling(ctx),
    element,
    below: world.children[0],
    above: world.children[2],
  };
}

describe('coaling rendering visibility', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(coalCraneFrame).mockReturnValue({
      frame: coalTimeline(null, null, 1),
      fill: 1,
      amount: 100,
    });
  });

  it('keeps detailed coal equipment available to the cab outside the overview', () => {
    const { update, below, above } = fixture(true);
    update({} as GameState, { scale: 2, tx: -10000, ty: 0 });
    expect(below.visible).toBe(true);
    expect(above.visible).toBe(true);
    expect(vi.mocked(paintCoalInstallation).mock.lastCall?.at(-2)).toBe(true);
  });

  it('skips hidden geometry, publishes stock and phase, and repaints current state on reentry', () => {
    const { update, element, below, above } = fixture();
    const state = {} as GameState;
    const hidden = { scale: 4, tx: -10000, ty: 0 };
    const visible = { scale: 4, tx: 0, ty: 0 };
    expect(update(state, hidden)).toBe(true);
    expect(below.visible).toBe(false);
    expect(above.visible).toBe(false);
    expect(paintCoalInstallation).not.toHaveBeenCalled();
    expect(update(state, hidden)).toBe(false);
    expect(update(state, visible)).toBe(true);
    expect(paintCoalInstallation).toHaveBeenCalledTimes(1);
    expect(update(state, hidden)).toBe(true);
    expect(update(state, visible)).toBe(true);
    expect(below.visible).toBe(true);
    expect(above.visible).toBe(true);
    expect(paintCoalInstallation).toHaveBeenCalledTimes(1);
    expect(update(state, hidden)).toBe(true);
    const frame = coalTimeline(20, { x: 0, y: 4.2, z: 2.65 }, 0.5);
    vi.mocked(coalCraneFrame).mockReturnValue({ frame, fill: 0.5, amount: 50 });
    expect(update(state, hidden)).toBe(false);
    expect(element.dataset).toEqual({ coalCrane: 'pour', coalStock: '50' });
    expect(paintCoalInstallation).toHaveBeenCalledTimes(1);
    expect(update(state, visible)).toBe(true);
    expect(below.visible).toBe(true);
    expect(above.visible).toBe(true);
    expect(paintCoalInstallation).toHaveBeenLastCalledWith(
      expect.anything(),
      expect.anything(),
      frame,
      0.5,
      Math.PI,
      {},
      true,
      { x: -1, y: 1.5 },
    );
    expect(update(state, visible)).toBe(false);
    expect(paintCoalInstallation).toHaveBeenCalledTimes(2);
    expect(update(state, { ...visible, scale: 2 })).toBe(true);
    expect(paintCoalInstallation).toHaveBeenLastCalledWith(
      expect.anything(),
      expect.anything(),
      frame,
      0.5,
      Math.PI,
      {},
      false,
      { x: -1, y: 1.5 },
    );
  });
});
