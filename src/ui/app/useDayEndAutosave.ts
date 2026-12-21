import { useEffect, useRef } from 'react';
import type { AppCtx } from './derive';
import { saveGame } from '../../persistence/save';
import { developmentLevel, tutorialActive } from '../../test-levels/requested';
import { SERVICE_START, dayOf, timeOfDay } from '../../simulation/service-day';

const JUMP = 3600;

export function isDayStartJump(before: number, after: number) {
  const sinceStart = timeOfDay(after) - SERVICE_START;
  return (
    after - before >= JUMP &&
    dayOf(after) > dayOf(before) &&
    sinceStart >= 0 &&
    sinceStart < 60
  );
}

export function useDayEndAutosave(ctx: AppCtx) {
  const { time } = ctx.state;
  const last = useRef(time);
  const { notify } = ctx.ui;
  useEffect(() => {
    const before = last.current;
    last.current = time;
    if (!isDayStartJump(before, time)) return;
    if (typeof indexedDB === 'undefined') return;
    if (developmentLevel() || tutorialActive()) return;
    const snapshot =
      ctx.state.levelId && ctx.checkpoint
        ? ctx.checkpoint()
        : Promise.resolve(ctx.state);
    snapshot
      .then((state) => saveGame(state, ctx.controls.current?.pose() ?? null))
      .then(() => notify('Neuer Tag: Spielstand automatisch gespeichert.'))
      .catch((e) => notify(`Automatisches Speichern fehlgeschlagen: ${e}`));
  }, [time, ctx.state, ctx.controls, ctx.checkpoint, notify]);
}
