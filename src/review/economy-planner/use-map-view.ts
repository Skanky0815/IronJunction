import {
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
  type WheelEvent,
} from 'react';
import type { Point } from './model';

const MIDDLE = 1;
const LINE_HEIGHT = 16;
const START: Point = { x: 0, y: 0 };

function startScale() {
  const fit = Math.floor(((window.innerWidth - 620) / 1160) * 10) / 10;
  return Math.min(1.2, Math.max(0.7, fit));
}

function usePan(move: (dx: number, dy: number) => void) {
  const last = useRef<Point | null>(null);
  const [panning, setPanning] = useState(false);
  const end = () => {
    last.current = null;
    setPanning(false);
  };
  return {
    panning,
    handlers: {
      onMouseDown: (e: MouseEvent) => e.button === MIDDLE && e.preventDefault(),
      onPointerDown: (e: PointerEvent<HTMLElement>) => {
        if (e.button !== MIDDLE) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        last.current = { x: e.clientX, y: e.clientY };
        setPanning(true);
      },
      onPointerMove: (e: PointerEvent) => {
        if (!last.current) return;
        move(e.clientX - last.current.x, e.clientY - last.current.y);
        last.current = { x: e.clientX, y: e.clientY };
      },
      onPointerUp: end,
      onPointerCancel: end,
    },
  };
}

export function useMapView() {
  const frame = useRef<HTMLDivElement>(null);
  const [view, setView] = useState(() => ({ ...START, scale: startScale() }));
  const move = (dx: number, dy: number) =>
    setView((v) => ({ ...v, x: v.x + dx, y: v.y + dy }));
  const { panning, handlers } = usePan(move);
  const onWheel = (e: WheelEvent) => {
    const unit = e.deltaMode ? LINE_HEIGHT : 1;
    move(-e.deltaX * unit, -e.deltaY * unit);
  };
  const zoom = (scale: number) => {
    const box = frame.current!.getBoundingClientRect();
    setView((v) => {
      const keep = (offset: number, size: number) =>
        size / 2 - ((size / 2 - offset) * scale) / v.scale;
      return { x: keep(v.x, box.width), y: keep(v.y, box.height), scale };
    });
  };
  const reset = () => setView({ ...START, scale: startScale() });
  return {
    frame,
    view,
    zoom,
    reset,
    panning,
    handlers: { ...handlers, onWheel },
  };
}
