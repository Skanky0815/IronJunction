import { BrandPlaque } from '../common/BrandPlaque';
import { useState } from 'react';
import type { AppCtx } from '../app/derive';
import { currentScene } from '../app/scene';
import { LinkedMenu } from '../linked/LinkedMenu';
import { MenuButtons, type MenuChoice } from './MenuButtons';
import { menuDialogOpen, useMenuDialog } from './useMenuDialog';
import { StationPicker, type StationChoice } from './StationPicker';
import {
  loadSavedGame,
  resumeGame,
  saveCurrentGame,
  startAtStation,
  unsaved,
} from './menu-actions';

type Start = StationChoice | 'load';

const message = (e: unknown) => (e instanceof Error ? e.message : String(e));

function useMenuTask() {
  const [note, setNote] = useState<string | null>(null);
  const run = (task: () => Promise<void>, done?: string) => {
    setNote(null);
    task().then(
      () => done && setNote(done),
      (e) => setNote(message(e)),
    );
  };
  return { note, run };
}

function useConfirmedStart(ctx: AppCtx, start: (kind: Start) => void) {
  const [pending, setPending] = useState<Start | null>(null);
  const chooseStart = (kind: Start) => {
    if (ctx.ui.menu.menu === 'pause' && unsaved(ctx)) return setPending(kind);
    start(kind);
  };
  const confirm = pending && {
    onCancel: () => setPending(null),
    onConfirm: () => {
      setPending(null);
      start(pending);
    },
  };
  return { confirm, chooseStart };
}

function useMenuChoice(ctx: AppCtx) {
  const showDialog = useMenuDialog(ctx);
  const { note, run } = useMenuTask();
  const [picking, setPicking] = useState(false);
  const [linking, setLinking] = useState(false);
  const start = useConfirmedStart(ctx, (kind) =>
    run(() =>
      kind === 'load' ? loadSavedGame(ctx) : startAtStation(ctx, kind),
    ),
  );
  const choose = (choice: MenuChoice) => {
    if (choice === 'resume') return resumeGame(ctx);
    if (showDialog(choice)) return;
    if (choice === 'new') return setPicking(true);
    if (choice === 'linked') return setLinking(true);
    if (choice === 'save')
      return run(() => saveCurrentGame(ctx), 'Spielstand gespeichert.');
    if (choice === 'load') start.chooseStart(choice);
  };
  return { note, picking, setPicking, linking, setLinking, choose, ...start };
}

export function MainMenu({ ctx }: { ctx: AppCtx }) {
  const choice = useMenuChoice(ctx);
  const pause = ctx.ui.menu.menu === 'pause';
  const covered = menuDialogOpen(ctx);
  const stationPicker = choice.picking && !choice.confirm;
  return (
    <div
      className={`game-menu ${pause ? 'pause' : 'start'} ${covered ? 'is-covered' : ''}`}
      inert={covered}
      aria-hidden={covered || undefined}
    >
      <section
        className={`game-menu-panel${stationPicker ? ' station-picker' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={
          stationPicker ? 'Stationsauswahl' : pause ? 'Pausenmenü' : 'Hauptmenü'
        }
      >
        {!stationPicker && <MenuHeader pause={pause} />}
        <MenuBody ctx={ctx} choice={choice} />
      </section>
    </div>
  );
}

function MenuHeader({ pause }: { pause: boolean }) {
  const scene = currentScene();
  return (
    <header>
      <h1>
        <BrandPlaque />
      </h1>
      <p>
        {scene.name} · {scene.kind}
        {pause && ' · Pause'}
      </p>
    </header>
  );
}

function MenuBody({
  ctx,
  choice,
}: {
  ctx: AppCtx;
  choice: ReturnType<typeof useMenuChoice>;
}) {
  if (choice.confirm) return <DiscardWarning {...choice.confirm} />;
  if (choice.linking)
    return <LinkedMenu ctx={ctx} onBack={() => choice.setLinking(false)} />;
  return (
    <>
      {choice.picking ? (
        <StationPicker
          onChoose={choice.chooseStart}
          onBack={() => choice.setPicking(false)}
        />
      ) : (
        <MenuButtons ctx={ctx} onChoose={choice.choose} />
      )}
      {choice.note && (
        <p className="menu-note" role="status">
          {choice.note}
        </p>
      )}
    </>
  );
}

function DiscardWarning(props: {
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div
      className="menu-warning"
      role="alertdialog"
      aria-label="Ungespeicherte Änderungen"
    >
      <p>
        Die laufende Partie hat ungespeicherte Änderungen. Sie gehen verloren.
      </p>
      <div className="button-row">
        <button
          type="button"
          className="secondary"
          autoFocus
          onClick={props.onCancel}
        >
          Abbrechen
        </button>
        <button type="button" className="danger" onClick={props.onConfirm}>
          Trotzdem fortfahren
        </button>
      </div>
    </div>
  );
}
