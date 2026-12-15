import { BrandPlaque } from '../common/BrandPlaque';
import { useState } from 'react';
import type { AppCtx } from '../app/derive';
import { currentScene } from '../app/scene';
import { MenuButtons, type MenuChoice } from './MenuButtons';
import { menuDialogOpen, useMenuDialog } from './useMenuDialog';
import {
  loadSavedGame,
  resumeGame,
  saveCurrentGame,
  startNewGame,
  unsaved,
} from './menu-actions';

type Pending = 'new' | 'load' | null;

const message = (e: unknown) => (e instanceof Error ? e.message : String(e));

function useMenuChoice(ctx: AppCtx) {
  const showDialog = useMenuDialog(ctx);
  const [note, setNote] = useState<string | null>(null),
    [confirm, setConfirm] = useState<Pending>(null),
    [teaser, setTeaser] = useState(false);
  const run = (task: () => Promise<void>, done?: string) => {
    setNote(null);
    task().then(
      () => done && setNote(done),
      (e) => setNote(message(e)),
    );
  };
  const start = (kind: 'new' | 'load') =>
    run(() => (kind === 'new' ? startNewGame(ctx) : loadSavedGame(ctx)));
  const choose = (choice: MenuChoice) => {
    if (choice === 'resume') return resumeGame(ctx);
    if (showDialog(choice)) return;
    if (choice === 'stations') return setTeaser((t) => !t);
    if (choice === 'save')
      return run(() => saveCurrentGame(ctx), 'Spielstand gespeichert.');
    if (choice !== 'new' && choice !== 'load') return;
    if (ctx.ui.menu.menu === 'pause' && unsaved(ctx)) return setConfirm(choice);
    start(choice);
  };
  return { note, confirm, setConfirm, teaser, choose, start };
}

export function MainMenu({ ctx }: { ctx: AppCtx }) {
  const choice = useMenuChoice(ctx);
  const pause = ctx.ui.menu.menu === 'pause';
  const covered = menuDialogOpen(ctx);
  return (
    <div
      className={`game-menu ${pause ? 'pause' : 'start'} ${covered ? 'is-covered' : ''}`}
      inert={covered}
      aria-hidden={covered || undefined}
    >
      <section
        className="game-menu-panel"
        role="dialog"
        aria-modal="true"
        aria-label={pause ? 'Pausenmenü' : 'Hauptmenü'}
      >
        <MenuHeader pause={pause} />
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
  if (choice.confirm)
    return (
      <DiscardWarning
        onCancel={() => choice.setConfirm(null)}
        onConfirm={() => {
          const kind = choice.confirm!;
          choice.setConfirm(null);
          choice.start(kind);
        }}
      />
    );
  return (
    <>
      <MenuButtons ctx={ctx} onChoose={choice.choose} />
      {choice.teaser && <StationTeaser />}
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

function StationTeaser() {
  return (
    <p className="menu-teaser">
      <a
        href="spiel.html?station=kleinwalde&amp;tutorial=albrecht"
        target="_blank"
        rel="noopener"
      >
        Tutorial mit Albrecht von Hagen
      </a>
      <br />
      <a href="spiel.html?station=kleinwalde" target="_blank" rel="noopener">
        Kleinwalde · Freie Übung
      </a>
      {' · '}
      <a href="spiel.html" target="_blank" rel="noopener">
        Falkenried
      </a>
    </p>
  );
}
