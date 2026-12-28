import {
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
  type RefObject,
  type WheelEvent,
} from 'react';
import type { Point } from './model';

const MIDDLE = 1;
const LINE_HEIGHT = 16;
const START: Point = { x: 0, y: 0 };

export type Extent = { width: number; height: number };
export const MIN_SCALE = 0.3;

function startScale({ width, height }: Extent) {
  const across = (window.innerWidth - 620) / width;
  const down = (window.innerHeight - 340) / height;
  return { across, down };
}

function fitted(extent: Extent, whole: boolean, box?: DOMRect) {
  const { across, down } = box?.width
    ? { across: box.width / extent.width, down: box.height / extent.height }
    : startScale(extent);
  if (whole) return Math.min(1.2, Math.max(MIN_SCALE, Math.min(across, down)));
  return Math.min(1.2, Math.max(0.7, Math.floor(across * 10) / 10));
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

function useFit(
  frame: RefObject<HTMLDivElement | null>,
  whole: boolean,
  fit: () => void,
) {
  const latest = useRef(fit);
  useLayoutEffect(() => {
    latest.current = fit;
  });
  useLayoutEffect(() => {
    if (!whole) return;
    const watch = new ResizeObserver(() => latest.current());
    watch.observe(frame.current!);
    return () => watch.disconnect();
  }, [frame, whole]);
}

function wheelMove(move: (dx: number, dy: number) => void) {
  return (e: WheelEvent) => {
    const unit = e.deltaMode ? LINE_HEIGHT : 1;
    move(-e.deltaX * unit, -e.deltaY * unit);
  };
}

export function useMapView(extent: Extent, whole: boolean) {
  const frame = useRef<HTMLDivElement>(null);
  const start = () => {
    const box = whole ? frame.current?.getBoundingClientRect() : undefined;
    return { ...START, scale: fitted(extent, whole, box) };
  };
  const [view, setView] = useState(start);
  useFit(frame, whole, () => setView(start()));
  const move = (dx: number, dy: number) =>
    setView((v) => ({ ...v, x: v.x + dx, y: v.y + dy }));
  const { panning, handlers } = usePan(move);
  const onWheel = wheelMove(move);
  const zoom = (scale: number) => {
    const box = frame.current!.getBoundingClientRect();
    setView((v) => {
      const keep = (offset: number, size: number) =>
        size / 2 - ((size / 2 - offset) * scale) / v.scale;
      return { x: keep(v.x, box.width), y: keep(v.y, box.height), scale };
    });
  };
  const reset = () => setView(start());
  return {
    frame,
    view,
    zoom,
    reset,
    panning,
    handlers: { ...handlers, onWheel },
  };
}
