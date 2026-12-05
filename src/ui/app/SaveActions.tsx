import { Download, Save } from 'lucide-react';
import { loadGame, saveGame } from '../../persistence/save';
import type { AppCtx } from './derive';
import { requestedTestLevel } from '../../test-levels/requested';

function useSaveActions(ctx: AppCtx) {
  const save = async () => {
    if (__TEST_LEVELS__ && requestedTestLevel())
      return ctx.ui.notify('Testebenen werden nicht gespeichert.');
    try {
      await saveGame(ctx.state);
      ctx.ui.notify('Spielstand lokal gespeichert.');
    } catch (e) {
      ctx.ui.notify(`Speichern fehlgeschlagen: ${String(e)}`);
    }
  };
  const load = async () => {
    try {
      await ctx.restore(await loadGame());
      ctx.ui.select(null);
      ctx.controls.current?.follow(null);
      ctx.ui.notify('Spielstand geladen.');
    } catch (e) {
      ctx.ui.notify(e instanceof Error ? e.message : String(e));
    }
  };
  return { save, load };
}

export function SaveActions({ ctx }: { ctx: AppCtx }) {
  const { save, load } = useSaveActions(ctx);
  return (
    <div className="save-actions">
      <button className="secondary" onClick={() => void save()}>
        <Save size={15} />
        Spielstand speichern
      </button>
      <button className="secondary" onClick={() => void load()}>
        <Download size={15} />
        Spielstand laden
      </button>
      <p>Der Spielstand wird lokal in diesem Browser gespeichert.</p>
    </div>
  );
}
