import { afterEach, describe, expect, it, vi } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { p8GameSetup } from '../../src/review/p8-game-setup';
import {
  deferredP8Focus,
  p8PreviewPoint,
} from '../../src/rendering/p8-preview-focus';
import {
  RendererStartError,
  worldRenderError,
} from '../../src/rendering/world-render-error';
import type { WorldContext } from '../../src/rendering/world-view-types';
import type { createCamera } from '../../src/rendering/world-view-camera';

afterEach(() => vi.unstubAllGlobals());

describe('P8-Vorschau beim asynchronen Kartenstart', () => {
  it('wartet ohne Fehler auf die noch fehlende Zugaufstellung', () => {
    expect(p8PreviewPoint(createWorld())).toBeNull();
  });

  it.each([false, true])(
    'liefert nach dem Laden einen endlichen Fokuspunkt, Kurve %s',
    (curve) => {
      const p = p8PreviewPoint(p8GameSetup(curve));
      expect(p).not.toBeNull();
      expect(Number.isFinite(p!.x + p!.y)).toBe(true);
    },
  );

  it('fokussiert erst nach Eintreffen des Worker-Spielstands und dann genau einmal', () => {
    vi.stubGlobal('location', { search: '?aufstellung=p8-kurve' });
    const current = { state: createWorld() };
    const ctx = {
      props: { current },
      element: { clientWidth: 1000, clientHeight: 800 },
    } as unknown as WorldContext;
    const focus = vi.fn();
    const run = deferredP8Focus(ctx, { focus } as unknown as ReturnType<
      typeof createCamera
    >);
    expect(() => run()).not.toThrow();
    expect(focus).not.toHaveBeenCalled();
    current.state = p8GameSetup(true);
    run();
    expect(focus).toHaveBeenCalledOnce();
    run();
    expect(focus).toHaveBeenCalledOnce();
  });

  it('bezeichnet Aufbaufehler nicht als fehlendes WebGL', () => {
    expect(worldRenderError(new TypeError('missing train'))).not.toContain(
      'WebGL',
    );
    expect(worldRenderError(new RendererStartError('init failed'))).toContain(
      'WebGL',
    );
  });
});
