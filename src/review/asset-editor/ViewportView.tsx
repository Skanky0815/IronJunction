import { useEffect, useRef, useState } from 'react';
import { useEditor } from './editor-context';
import type { EditorContextValue } from './editor-context';
import { EditorViewport } from './viewport/viewport';
import type { PickEvent } from './viewport/viewport-picking';
import { viewportInput } from './viewport-input';
import { handleDrag } from './drag-handler';

function handlePick(ctx: EditorContextValue, e: PickEvent) {
  const { state, dispatch, view } = ctx;
  if (e.kind === 'template') {
    const points = [...view.template.points, e.point].slice(-2);
    return view.setTemplate({ points });
  }
  if (e.kind === 'anchor') return dispatch({ type: 'anchor', id: e.id });
  if (e.kind !== 'part') return;
  if (
    view.options.tool === 'measure' &&
    state.selected &&
    e.id !== state.selected
  )
    return dispatch({ type: 'measure', id: e.id });
  dispatch({ type: 'select', id: e.id });
}

function useViewport(
  host: React.RefObject<HTMLDivElement | null>,
  ctx: EditorContextValue,
) {
  const viewport = useRef<EditorViewport | null>(null);
  const latest = useRef(ctx);
  latest.current = ctx;
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    try {
      viewport.current = new EditorViewport(
        host.current!,
        (e) => handlePick(latest.current, e),
        (e) => handleDrag(latest.current, e),
      );
    } catch {
      setFailed(true);
    }
    return () => viewport.current?.dispose();
  }, [host]);
  return { viewport, failed };
}

function useCameraFit(
  ctx: EditorContextValue,
  viewport: React.RefObject<EditorViewport | null>,
) {
  const { view: name, viewVersion } = ctx.view.options;
  const box = ctx.derived.box;
  const latest = useRef(box);
  latest.current = box;
  useEffect(() => {
    if (latest.current) viewport.current?.setView(name, latest.current);
  }, [
    viewVersion,
    ctx.state.assetId,
    ctx.state.variant,
    viewport,
    name,
    box === null,
  ]);
}

export function ViewportView() {
  const ctx = useEditor();
  const host = useRef<HTMLDivElement>(null);
  const { viewport, failed } = useViewport(host, ctx);
  const input = viewportInput(ctx);
  useEffect(() => viewport.current?.update(input));
  useCameraFit(ctx, viewport);
  return (
    <div
      className="editor-viewport"
      ref={host}
      data-tool={ctx.view.options.tool}
    >
      {failed && (
        <p className="hint">
          Die 3D-Ansicht konnte nicht gestartet werden (WebGL fehlt).
        </p>
      )}
    </div>
  );
}
