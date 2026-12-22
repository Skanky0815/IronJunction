import { useEffect, useRef, useState } from 'react';
import type { DomainEvent, GameState } from '../../shared/types';

export type RadioToast = {
  event: DomainEvent;
  count: number;
  until: number;
  ids: number[];
};
type Mark = Pick<DomainEvent, 'id' | 'time' | 'message'> | null;

export const TOAST_MS = 9000;
export const TOAST_LIMIT = 3;
const KEEP = 12;
type SetToasts = (f: (list: RadioToast[]) => RadioToast[]) => void;

function markOf(state: GameState): Mark {
  const e = state.events.at(-1);
  return e ? { id: e.id, time: e.time, message: e.message } : null;
}

export function continues(prev: Mark, events: DomainEvent[]) {
  if (!prev) return false;
  const e = events.find((x) => x.id === prev.id);
  return !!e && e.time === prev.time && e.message === prev.message;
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

function useExpiry(setToasts: SetToasts, held: boolean) {
  useEffect(() => {
    if (held) return;
    const timer = window.setInterval(() => {
      const now = Date.now();
      setToasts((list) =>
        list.some((t) => t.until <= now)
          ? list.filter((t) => t.until > now)
          : list,
      );
    }, 250);
    return () => window.clearInterval(timer);
  }, [held, setToasts]);
}

function useFreshRadio(
  state: GameState,
  onReset: (id: number) => void,
  setToasts: SetToasts,
) {
  const mark = useRef<Mark>(null);
  useEffect(() => {
    const prev = mark.current;
    mark.current = markOf(state);
    if (!continues(prev, state.events)) {
      setToasts(() => []);
      onReset(mark.current?.id ?? -1);
      return;
    }
    const fresh = state.events.filter((e) => e.radio && e.id > prev!.id);
    if (!fresh.length) return;
    const now = Date.now();
    setToasts((list) =>
      fresh.reduce((l, e) => mergeToast(l, e, state.speed > 1, now), list),
    );
  }, [state, onReset, setToasts]);
}

export function useRadioFeed(state: GameState, onReset: (id: number) => void) {
  const [toasts, setToasts] = useState<RadioToast[]>([]);
  const [held, setHeld] = useState(false);
  useFreshRadio(state, onReset, setToasts);
  useExpiry(setToasts, held);
  const hold = (on: boolean) => {
    setHeld(on);
    if (!on)
      setToasts((list) =>
        list.map((t) => ({
          ...t,
          until: Math.max(t.until, Date.now() + 3000),
        })),
      );
  };
  const dismiss = (t: RadioToast) =>
    setToasts((list) => list.filter((x) => x !== t));
  return { toasts, hold, dismiss, clear: () => setToasts([]) };
}
