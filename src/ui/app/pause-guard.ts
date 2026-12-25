import { useEffect, useRef } from 'react';
import type { AppCtx } from './derive';

export type PauseReason = 'start' | 'background' | 'options' | 'manual';

function usePauseOnce(ctx: AppCtx) {
  const latest = useRef(ctx);
  latest.current = ctx;
  const pending = useRef(false);
  if (ctx.state.paused) pending.current = false;
  const pause = useRef((reason: PauseReason) => {
    const { state, command, ui } = latest.current;
    if (state.linked || state.paused || pending.current) return;
    pending.current = true;
    command({ type: 'pause' });
    ui.panels.setPauseHint(reason);
  });
  return pause.current;
}

export function usePauseGuard(ctx: AppCtx) {
  const pause = usePauseOnce(ctx);
  const { panels } = ctx.ui;
  const { setPauseHint } = panels;
  useEffect(() => {
    const hidden = () => document.hidden && pause('background');
    document.addEventListener('visibilitychange', hidden);
    return () => document.removeEventListener('visibilitychange', hidden);
  }, [pause]);
  useEffect(() => {
    if (panels.optionsOpen) pause('options');
  }, [panels.optionsOpen, pause]);
  useEffect(() => {
    if (!ctx.state.paused) setPauseHint(null);
  }, [ctx.state.paused, setPauseHint]);
}
