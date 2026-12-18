import { useEffect, useRef } from 'react';
import type { EditorContextValue } from './editor-context';
import { VIEWS } from './viewport/viewport-camera';

const typing = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (['INPUT', 'SELECT', 'TEXTAREA'].includes(target.tagName) ||
    target.isContentEditable);

function history(ctx: EditorContextValue, e: KeyboardEvent) {
  if (!(e.ctrlKey || e.metaKey)) return false;
  const key = e.key.toLowerCase();
  if (key === 'z' && e.shiftKey) ctx.actions.redo();
  else if (key === 'z') ctx.actions.undo();
  else if (key === 'y') ctx.actions.redo();
  else return false;
  e.preventDefault();
  return true;
}

function single(ctx: EditorContextValue, e: KeyboardEvent) {
  const { view } = ctx;
  const target = VIEWS.find((v) => v.key === e.key);
  if (target) return view.showView(target.id);
  const key = e.key.toLowerCase();
  if (key === 'm')
    return view.set({
      tool: view.options.tool === 'measure' ? 'select' : 'measure',
    });
  if (key === 'k') return view.set({ collisions: !view.options.collisions });
  if (e.key === '?') return view.set({ help: !view.options.help });
  if (e.key === 'Escape') {
    view.set({ help: false, picker: false });
    ctx.dispatch({ type: 'measure', id: null });
  }
}

export function useShortcuts(ctx: EditorContextValue) {
  const latest = useRef(ctx);
  latest.current = ctx;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (typing(e.target) || history(latest.current, e) || e.altKey) return;
      if (e.ctrlKey || e.metaKey) return;
      single(latest.current, e);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
}
