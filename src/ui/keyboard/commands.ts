import { chooseVehicle, type AppCtx } from '../app/derive';
import { playWhistle, type Whistle } from '../sound/sound-engine';
import { TAP_DISTANCE } from './held-pan';
import { resumeGame } from '../menu/menu-actions';
import { mainInterlocking } from '../../simulation/interlocking-order';

export const pan = (x: number, y: number) => (ctx: AppCtx) => {
  ctx.controls.current?.pan(x * TAP_DISTANCE, y * TAP_DISTANCE);
  return !!ctx.controls.current;
};
export const zoom = (factor: number) => (ctx: AppCtx) => {
  ctx.controls.current?.zoom(factor);
  return !!ctx.controls.current;
};
export const rotate = (step: number) => (ctx: AppCtx) => {
  ctx.controls.current?.rotate(step);
  return !!ctx.controls.current;
};
export const tilt = (step: number) => (ctx: AppCtx) => {
  ctx.controls.current?.tilt(step);
  return !!ctx.controls.current;
};
const SPEEDS = [1, 2, 4, 8];
export const speedStep = (step: number) => (ctx: AppCtx) => {
  const index = SPEEDS.indexOf(ctx.state.speed) + step;
  const next = SPEEDS[Math.max(0, Math.min(SPEEDS.length - 1, index))];
  return next !== ctx.state.speed && trigger(`speed-${next}`);
};
export const fit = (ctx: AppCtx) => {
  ctx.controls.current?.fit();
  return !!ctx.controls.current;
};

function usable(element: HTMLElement) {
  return (
    element.offsetParent !== null && !(element as HTMLButtonElement).disabled
  );
}

export function trigger(id: string) {
  const candidates = [
    ...document.querySelectorAll<HTMLElement>(`[data-shortcut="${id}"]`),
  ].filter(usable);
  const target =
    id === 'mode'
      ? candidates.find((e) => e.getAttribute('aria-pressed') !== 'true')
      : candidates[0];
  target?.click();
  return !!target;
}

export const switchInterlocking = (step: number) => () => {
  const buttons = [
    ...document.querySelectorAll<HTMLButtonElement>(
      'nav[aria-label="Örtliche Stellwerke"] button',
    ),
  ];
  if (!buttons.length) return false;
  const current = buttons.findIndex((b) => b.classList.contains('selected'));
  buttons[(current + step + buttons.length) % buttons.length].click();
  return true;
};

export function nextLocomotive(ctx: AppCtx) {
  const { state, ui } = ctx;
  const locos = state.consists
    .filter((c) => !c.offstage)
    .flatMap((c) => c.vehicleIds)
    .filter((id) => state.vehicles[id].kind === 'locomotive');
  if (!locos.length) return false;
  const selection = ui.nav.selection;
  const index =
    selection?.kind === 'vehicle' ? locos.indexOf(selection.id) : -1;
  chooseVehicle(ctx, locos[(index + 1) % locos.length]);
  return true;
}

export const blowWhistle = (name: Whistle) => (ctx: AppCtx) => {
  const { vehicle } = ctx.sel;
  if (vehicle?.kind !== 'locomotive') return false;
  playWhistle(name, vehicle.id);
  return true;
};

export function escape(ctx: AppCtx) {
  const { menu } = ctx.ui.menu;
  if (menu) return menu === 'pause' && (resumeGame(ctx), true);
  if (ctx.ui.nav.mode !== 'select') {
    ctx.ui.nav.setMode('select');
    return true;
  }
  return trigger('close');
}

export function reverse(ctx: AppCtx) {
  const { vehicle, consist, automatic, handling, reservation } = ctx.sel;
  if (
    vehicle?.kind !== 'locomotive' ||
    !consist ||
    automatic ||
    handling ||
    consist.target !== null ||
    reservation ||
    consist.service
  )
    return false;
  ctx.command({ type: 'reverse', consistId: consist.id });
  return true;
}

export function couple(ctx: AppCtx) {
  const { consist, powered, automatic, handling, reservation } = ctx.sel;
  if (
    !consist ||
    !powered ||
    automatic ||
    handling ||
    consist.target !== null ||
    reservation ||
    consist.service
  )
    return false;
  ctx.command({ type: 'couple', consistId: consist.id });
  return true;
}

export function openInterlocking(ctx: AppCtx) {
  ctx.ui.select({
    kind: 'interlocking',
    id: mainInterlocking(ctx.state.network).id,
  });
  return true;
}
