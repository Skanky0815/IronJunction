import { useEffect, useRef, useState } from 'react';
import { isShunter } from './radio-view';
import type { Consist, DomainEvent, GameState } from '../../shared/types';

export type RadioToast = {
  event: DomainEvent;
  count: number;
  until: number;
  ids: number[];
};
export type Mark = Pick<DomainEvent, 'id' | 'time' | 'message'> | null;

export const TOAST_MS = 9000;
export const TOAST_LIMIT = 3;
const KEEP = 12;
type SetToasts = (f: (list: RadioToast[]) => RadioToast[]) => void;

export function markOf(state: GameState): Mark {
  const e = state.events.at(-1);
  return e ? { id: e.id, time: e.time, message: e.message } : null;
}

export function continues(prev: Mark, events: DomainEvent[]) {
  if (!prev) return false;
  const e = events.find((x) => x.id === prev.id);
  return !!e && e.time === prev.time && e.message === prev.message;
}

export function freshEvents(prev: Mark, state: GameState) {
  if (prev && !continues(prev, state.events)) return null;
  return state.events.filter((e) => e.radio && e.id > (prev?.id ?? -1));
}

export function mergeToast(
  list: RadioToast[],
  event: DomainEvent,
  bundle: boolean,
  now: number,
) {
  const distance = event.radio?.line?.id === 'shunt-distance';
  const same =
    bundle || distance
      ? list.find(
          (t) =>
            t.event.radio?.from === event.radio?.from &&
            (t.event.radio?.line?.id === 'shunt-distance') === distance,
        )
      : undefined;
  const toast = {
    event,
    count: distance ? 1 : (same?.count ?? 0) + 1,
    until: now + TOAST_MS,
    ids: [event.id, ...(same?.ids ?? [])],
  };
  return [toast, ...list.filter((t) => t !== same)].slice(0, KEEP);
}

function useExpiry(setToasts: SetToasts) {
  const region = useRef<HTMLElement>(null);
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (region.current?.matches(':hover')) return;
      const now = Date.now();
      setToasts((list) =>
        list.some((t) => t.until <= now)
          ? list.filter((t) => t.until > now)
          : list,
      );
    }, 250);
    return () => window.clearInterval(timer);
  }, [setToasts]);
  return region;
}

export function cabCall(c: Consist, event: DomainEvent) {
  const r = event.radio;
  return (
    r &&
    ((r.role === 'dispatcher' && !r.notice) || isShunter(event)) &&
    r.targets.some((t) => t.kind === 'vehicle' && c.vehicleIds.includes(t.id))
  );
}

export function crewWarning(c: Consist, event: DomainEvent) {
  const r = event.radio;
  return (
    r?.line?.id === 'engine-warning' &&
    r.targets.some((t) => t.kind === 'vehicle' && c.vehicleIds.includes(t.id))
  );
}

function addCalls(
  state: GameState,
  list: RadioToast[],
  fresh: DomainEvent[],
  now: number,
) {
  const cab = state.consists.find((c) => c.cab);
  if (!cab)
    return fresh.reduce((l, e) => mergeToast(l, e, state.speed > 1, now), list);
  const own = fresh.findLast((e) => cabCall(cab, e));
  const others = list.filter((t) => !cabCall(cab, t.event));
  const rest = fresh
    .filter((e) => !cabCall(cab, e))
    .reduce((l, e) => mergeToast(l, e, state.speed > 1, now), others);
  const current = own
    ? mergeToast([], own, false, now)
    : list.filter((t) => cabCall(cab, t.event));
  return [...current, ...rest].slice(0, KEEP);
}

function useFreshRadio(
  state: GameState,
  onReset: (id: number) => void,
  setToasts: SetToasts,
) {
  const mark = useRef<Mark | undefined>(undefined);
  useEffect(() => {
    const prev = mark.current;
    mark.current = markOf(state);
    const fresh = prev === undefined ? null : freshEvents(prev, state);
    if (!fresh) {
      setToasts(() => []);
      onReset(mark.current?.id ?? -1);
      return;
    }
    if (!fresh.length) return;
    const now = Date.now();
    setToasts((list) => addCalls(state, list, fresh, now));
  }, [state, onReset, setToasts]);
}

export function useRadioFeed(state: GameState, onReset: (id: number) => void) {
  const [toasts, setToasts] = useState<RadioToast[]>([]);
  useFreshRadio(state, onReset, setToasts);
  const region = useExpiry(setToasts);
  const resume = () => {
    const until = Date.now() + 3000;
    setToasts((list) =>
      list.map((t) => ({ ...t, until: Math.max(t.until, until) })),
    );
  };
  const dismiss = (t: RadioToast) =>
    setToasts((list) => list.filter((x) => x !== t));
  return { toasts, region, resume, dismiss, clear: () => setToasts([]) };
}
