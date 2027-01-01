import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
  type RefObject,
} from 'react';
import type { Box, Spot } from './map-scene';

type Camera = Spot & { scale: number };
export type Fit = {
  whole?: boolean;
  box: Box;
  most: number;
  foot: number;
  focus: Spot;
};

const SLIP = 6;
const SIDE = 44;
const TOP = 30;
const LEAST = 0.3;
const MOST = 4;
const READABLE = 0.55;
const NARROW = 600;

function fitted(
  { box, most, foot, focus, whole: showAll }: Fit,
  frame: DOMRect,
): Camera {
  if (!frame.width) return { x: 0, y: 0, scale: 1 };
  const height = frame.height - foot;
  const whole = Math.min(
    (frame.width - SIDE) / box.width,
    (height - TOP) / box.height,
    most,
  );
  const least = READABLE * Math.min(2, most);
  const close = !showAll && frame.width < NARROW && whole < least;
  const scale = close ? least : whole;
  const middle = close
    ? focus
    : { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  return {
    x: frame.width / 2 - middle.x * scale,
    y: height / 2 - middle.y * scale,
    scale,
  };
}

function zoomed(c: Camera, by: number, at: Spot): Camera {
  const scale = Math.min(MOST, Math.max(LEAST, c.scale * by));
  const k = scale / c.scale;
  return { x: at.x - (at.x - c.x) * k, y: at.y - (at.y - c.y) * k, scale };
}

type Change = (update: (camera: Camera) => Camera) => void;

function pinch(points: Map<number, Spot>, id: number, to: Spot) {
  const other = [...points].find(([key]) => key !== id)![1];
  const reach = (p: Spot) => Math.hypot(p.x - other.x, p.y - other.y) || 1;
  return { by: reach(to) / reach(points.get(id)!), at: other };
}

function spot(e: PointerEvent<Element>): Spot {
  const frame = e.currentTarget.getBoundingClientRect();
  return { x: e.clientX - frame.x, y: e.clientY - frame.y };
}

function useDrag(change: Change) {
  const points = useRef(new Map<number, Spot>());
  const moved = useRef(0);
  const end = (e: PointerEvent) => points.current.delete(e.pointerId);
  return {
    onPointerDown: (e: PointerEvent<Element>) => {
      if (!points.current.size) moved.current = 0;
      points.current.set(e.pointerId, spot(e));
    },
    onPointerMove: (e: PointerEvent<Element>) => {
      const from = points.current.get(e.pointerId);
      if (!from) return;
      const to = spot(e);
      const [dx, dy] = [to.x - from.x, to.y - from.y];
      const two = points.current.size > 1;
      moved.current += two ? SLIP : Math.hypot(dx, dy);
      if (moved.current < SLIP) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      const grip = two ? pinch(points.current, e.pointerId, to) : null;
      points.current.set(e.pointerId, to);
      if (grip) change((c) => zoomed(c, grip.by, grip.at));
      else change((c) => ({ ...c, x: c.x + dx, y: c.y + dy }));
    },
    onPointerUp: end,
    onPointerCancel: end,
    onClickCapture: (e: MouseEvent) => {
      if (moved.current >= SLIP && e.detail) e.stopPropagation();
    },
  };
}

function useWheel(frame: RefObject<SVGSVGElement | null>, change: Change) {
  useEffect(() => {
    const svg = frame.current!;
    const turn = (e: WheelEvent) => {
      e.preventDefault();
      const { x, y } = svg.getBoundingClientRect();
      const at = { x: e.clientX - x, y: e.clientY - y };
      change((c) => zoomed(c, Math.exp(-e.deltaY / 500), at));
    };
    svg.addEventListener('wheel', turn, { passive: false });
    return () => svg.removeEventListener('wheel', turn);
  }, [frame, change]);
}

export function useMapCamera(fit: Fit) {
  const frame = useRef<SVGSVGElement>(null);
  const [camera, setCamera] = useState<Camera>({ x: 0, y: 0, scale: 1 });
  const reset = useCallback(
    () => setCamera(fitted(fit, frame.current!.getBoundingClientRect())),
    [fit],
  );
  useLayoutEffect(() => {
    reset();
    const watch = new ResizeObserver(reset);
    watch.observe(frame.current!);
    return () => watch.disconnect();
  }, [reset]);
  useWheel(frame, setCamera);
  const zoom = (by: number) => {
    const { width, height } = frame.current!.getBoundingClientRect();
    setCamera((c) => zoomed(c, by, { x: width / 2, y: height / 2 }));
  };
  const transform = `translate(${camera.x} ${camera.y}) scale(${camera.scale})`;
  return { frame, transform, reset, zoom, handlers: useDrag(setCamera) };
}
