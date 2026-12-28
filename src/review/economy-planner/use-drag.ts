import { useEffect, useRef, useState, type PointerEvent } from 'react';

export type DragItem = {
  kind: 'template' | 'site' | 'restore';
  id: string;
  name: string;
};
export type Drag = {
  item: DragItem;
  x: number;
  y: number;
  station: string | null;
  moved: boolean;
};

const THRESHOLD = 5;

function stationAt(x: number, y: number) {
  const hit = document.elementFromPoint(x, y)?.closest('[data-station]');
  return hit?.getAttribute('data-station') ?? null;
}

function useDragEvents(
  active: boolean,
  move: (e: globalThis.PointerEvent) => void,
  end: (e: globalThis.PointerEvent | null) => void,
) {
  const handlers = useRef({ move, end });
  useEffect(() => {
    handlers.current = { move, end };
  });
  useEffect(() => {
    if (!active) return;
    const onMove = (e: globalThis.PointerEvent) => handlers.current.move(e);
    const onUp = (e: globalThis.PointerEvent) => handlers.current.end(e);
    const onCancel = () => handlers.current.end(null);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onCancel();
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
      window.removeEventListener('keydown', onKey);
    };
  }, [active]);
}

export function useDrag(drop: (item: DragItem, station: string) => void) {
  const [drag, setDrag] = useState<Drag | null>(null);
  useDragEvents(
    !!drag,
    ({ clientX: x, clientY: y }) =>
      setDrag((d) => {
        if (!d) return d;
        const moved = d.moved || Math.hypot(x - d.x, y - d.y) > THRESHOLD;
        return moved ? { ...d, x, y, moved, station: stationAt(x, y) } : d;
      }),
    (e) => {
      const station = e && stationAt(e.clientX, e.clientY);
      if (drag?.moved && station) drop(drag.item, station);
      setDrag(null);
    },
  );
  const start = (item: DragItem) => (e: PointerEvent) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const { clientX: x, clientY: y } = e;
    setDrag({ item, x, y, station: null, moved: false });
  };
  return { drag: drag?.moved ? drag : null, start };
}

export type StartDrag = ReturnType<typeof useDrag>['start'];
