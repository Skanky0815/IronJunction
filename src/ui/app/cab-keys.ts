import { useEffect, useEffectEvent } from 'react';
import type { CabLook } from '../../rendering/world-view-types';
import type { CabAction } from '../../shared/protocol';
import type { AppCtx } from './derive';
import { cabPosition } from '../../rendering/cab-projection';
import { cabLayouts } from '../../rendering/cab-layout';
import type { RegisteredCab } from '../../shared/cab-profile';
import { isCapturing } from '../keyboard/bindings';
import { ignoredTarget } from '../keyboard/useKeyboardShortcuts';

type Step = Extract<CabAction, { kind: 'step' }>;
const keys: Record<string, [Step['lever'], Step['delta']]> = {
  w: ['direction', 1],
  s: ['direction', -1],
  a: ['throttle', 1],
  d: ['throttle', -1],
  ö: ['brake', -1],
  ä: ['brake', 1],
  ü: ['locoBrake', -1],
  '+': ['locoBrake', 1],
};
type Options = {
  profile: RegisteredCab;
  ctx: AppCtx;
  look: CabLook | null;
  setLook: (look: CabLook) => void;
  send: (action: CabAction) => void;
};

export function blocked(ctx: AppCtx, e: KeyboardEvent) {
  const { menu, loading } = ctx.ui.menu;
  return (
    menu ||
    loading ||
    isCapturing() ||
    e.ctrlKey ||
    e.altKey ||
    e.metaKey ||
    (ignoredTarget(e.target) &&
      !(
        e.target instanceof HTMLInputElement &&
        e.target.type === 'range' &&
        e.target.closest('.cab-panel') &&
        !e.key.startsWith('Arrow')
      )) ||
    document.hidden ||
    document.querySelector('[role="dialog"],dialog[open]')
  );
}
function atLimit(
  ctx: AppCtx,
  cutoff: number,
  lever: Step['lever'],
  delta: number,
) {
  const c = ctx.state.consists.find((x) => x.cab);
  const cab = c?.cab;
  if (!c || !cab || c.uncoupling) return true;
  if (lever === 'throttle')
    return delta > 0
      ? !!(cab.brake || cab.locoBrake || !cab.direction || cab.throttle >= 100)
      : !cab.throttle;
  if (lever === 'direction')
    return (
      cab.direction * delta >= cutoff ||
      !!(
        c.speed &&
        !cab.direction &&
        ctx.state.vehicles[cab.locomotiveId].facing !== delta
      )
    );
  return delta > 0 ? cab[lever] >= 100 : cab[lever] <= 0;
}
function cabKey(options: Options, e: KeyboardEvent) {
  const { ctx, look, setLook, send, profile } = options;
  if (blocked(ctx, e)) return;
  const key = e.key.toLowerCase();
  const side = key === 'arrowleft' ? -1 : key === 'arrowright' ? 1 : 0;
  const step = Object.hasOwn(keys, key) ? keys[key] : null;
  if (key !== 'c' && !step && (!side || !look)) return;
  e.preventDefault();
  e.stopPropagation();
  if (e.repeat) return;
  if (key === 'c') {
    send({ kind: 'drains' });
    return;
  }
  if (side) {
    setLook(
      cabPosition(cabLayouts[profile.id], look?.side === side ? 0 : side),
    );
    return;
  }
  if (!step) return;
  const [lever, delta] = step;
  if (atLimit(ctx, profile.cutoff, lever, delta)) return;
  send({ kind: 'step', lever, delta });
  return lever;
}
function heldKeys(press: (e: KeyboardEvent) => string | undefined) {
  const timers = new Map<string, number>();
  const stop = (key: string) => {
    window.clearInterval(timers.get(key));
    timers.delete(key);
  };
  const clear = () => Array.from(timers.keys()).forEach(stop);
  const up = (e: KeyboardEvent) => stop(e.key.toLowerCase());
  const down = (e: KeyboardEvent) => {
    const lever = press(e);
    if (!lever) return;
    const key = e.key.toLowerCase();
    for (const held of timers.keys()) if (keys[held][0] === lever) stop(held);
    timers.set(
      key,
      window.setInterval(() => {
        if (!press(e)) stop(key);
      }, 25),
    );
  };
  return { down, up, clear };
}
export function useCabKeys(options: Options) {
  const press = useEffectEvent((e: KeyboardEvent) => cabKey(options, e));
  useEffect(() => {
    const { down, up, clear } = heldKeys((e) => press(e));
    window.addEventListener('keydown', down, true);
    window.addEventListener('keyup', up, true);
    window.addEventListener('blur', clear);
    document.addEventListener('visibilitychange', clear);
    return () => {
      clear();
      window.removeEventListener('keydown', down, true);
      window.removeEventListener('keyup', up, true);
      window.removeEventListener('blur', clear);
      document.removeEventListener('visibilitychange', clear);
    };
  }, []);
}
