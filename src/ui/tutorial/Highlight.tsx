import { lessonEngine, lessonBox, handSwitch, lessonModel } from './steps';
import { useLayoutEffect, useRef } from 'react';
import { toScreen, toScreenAt } from '../../rendering/camera-transform';
import { handSwitchHandles } from '../../rendering/hand-switch-hit';
import { switchLanternPlacement } from '../../rendering/switch-lantern-placement';
import { RAIL_LEVEL } from '../../rendering/track-style';
import type { CameraView } from '../../rendering/world-view-types';
import type { Command } from '../../shared/types';
import { sample } from '../../simulation/geometry';
import { vehiclePoses } from '../../simulation/track';
import type { AppCtx } from '../app/derive';
import { busy, locomotive, type Step } from './steps';

export const boxActions: Command['type'][] = [
  'signal',
  'switch',
  'releasePreparedRoute',
  'lockDetectedRoute',
  'offerService',
  'forwardBlock',
  'requestLinePermission',
];

export function needsVehicle(ctx: AppCtx, action: Command) {
  return (
    ctx.sel.consist?.id !== locomotive(ctx.state).id ||
    (action.type === 'reverse' &&
      ctx.sel.vehicle?.id !== lessonEngine(ctx.state))
  );
}

function control(ctx: AppCtx, a: Command) {
  switch (a.type) {
    case 'signal':
      return 'signal-' + a.signalId;
    case 'switch':
      return 'switch-' + a.switchId;
    case 'lockDetectedRoute':
      return 'lock-' + a.signalId;
    case 'releasePreparedRoute':
      return 'release-' + a.routeId;
    case 'offerService':
      return 'offer-' + a.consistId;
    case 'forwardBlock':
      return 'forwardBlock';
    case 'requestLinePermission':
      return 'permission-' + a.direction;
    case 'split':
      return 'split-' + a.after;
    case 'movementMode':
      return 'mode-' + a.mode;
    case 'reverse':
    case 'couple':
      return 'key';
    case 'driveTo':
      return ctx.ui.nav.mode === 'route' ? 'locate' : 'route';
  }
}

type MapTarget =
  | 'lok'
  | { switchId: string }
  | Pick<Extract<Command, { type: 'driveTo' }>, 'edgeId' | 'distance'>;
type Target = { id: string | undefined; map?: MapTarget };

function target(ctx: AppCtx, step: Step): Target {
  const s = ctx.state,
    c = locomotive(s);
  if (step.visit) return { id: step.visit };
  if (busy(s, c) || !step.command)
    return { id: s.paused ? 'pause' : undefined };
  const a = step.command(s, c);
  if (a.type === 'switch' && handSwitch(s, a.switchId))
    return { id: 'locate', map: { switchId: a.switchId } };
  if (a.type === 'interlockingMode') return { id: undefined };
  const id = control(ctx, a);
  if (boxActions.includes(a.type))
    return {
      id:
        ctx.sel.interlocking?.id === lessonBox(s) ? id : 'jump-' + lessonBox(s),
    };
  if (needsVehicle(ctx, a)) return { id: 'locate', map: 'lok' };
  if (a.type === 'driveTo' && ctx.ui.nav.mode === 'route')
    return { id, map: a };
  return { id };
}

function useOutline(id?: string) {
  useLayoutEffect(() => {
    if (!id) return;
    const selector =
      id === 'pause' || id === 'route' ? 'data-shortcut' : 'data-guide';
    const item = document.querySelector<HTMLElement>(`[${selector}="${id}"]`);
    if (!item) return;
    item.classList.add('lesson-highlight');
    item.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    return () => item.classList.remove('lesson-highlight');
  }, [id]);
}

function position(ctx: AppCtx, map: MapTarget, view: CameraView) {
  const n = ctx.state.network;
  if (map !== 'lok' && 'switchId' in map) {
    const sw = n.switches.find((w) => w.id === map.switchId)!;
    const p = switchLanternPlacement(n, sw);
    const angle = p.branch ? (p.side * Math.PI) / 2 : 0;
    const { weight } = handSwitchHandles(p.side, angle, p.yaw, p.handSide);
    return toScreen(view, {
      x: p.ground.x + weight.x,
      y: p.ground.y + weight.y,
    });
  }
  const point =
    map === 'lok'
      ? vehiclePoses(ctx.state).find((p) => p.id === lessonEngine(ctx.state))!
      : sample(n.edges[map.edgeId].geometry, map.distance);
  return toScreenAt(view, {
    ...point,
    z: RAIL_LEVEL + (map === 'lok' ? 1.5 : 0),
  });
}

function place(el: HTMLElement, x: number, y: number) {
  const parent = el.parentElement!;
  const visible =
    x > 18 &&
    x < parent.clientWidth - 18 &&
    y > 18 &&
    y < parent.clientHeight - 18;
  el.dataset.visible = String(visible);
  el.dataset.moveLesson = String(
    visible &&
      y > parent.clientHeight * 0.53 &&
      Math.abs(x - parent.clientWidth / 2) < 280,
  );
  el.style.transform = `translate(${x}px,${y}px)`;
}

function followPoint(ctx: AppCtx, map: MapTarget, el: HTMLElement) {
  let frame = 0,
    last = '';
  function draw() {
    const view = ctx.controls.current?.cameraView?.();
    if (view) {
      const key = JSON.stringify(view);
      if (key !== last) {
        last = key;
        const { x, y } = position(ctx, map, view);
        place(el, x, y);
      }
    }
    frame = requestAnimationFrame(draw);
  }
  draw();
  return () => cancelAnimationFrame(frame);
}

export function Highlight({ ctx, step }: { ctx: AppCtx; step: Step }) {
  const { id, map } = target(ctx, step);
  useOutline(id);
  return map ? <MapMarker ctx={ctx} map={map} label={step.label} /> : null;
}

export function MapMarker({
  ctx,
  map,
  label,
}: {
  ctx: AppCtx;
  map: MapTarget;
  label: string;
}) {
  const marker = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (marker.current && typeof requestAnimationFrame === 'function')
      return followPoint(ctx, map, marker.current);
  }, [ctx, map]);
  return (
    <div ref={marker} className="lesson-marker" aria-hidden="true">
      <span>
        {map === 'lok'
          ? lessonModel(ctx.state)
          : 'switchId' in map
            ? map.switchId
            : label}
      </span>
    </div>
  );
}
