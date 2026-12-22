import { Save } from 'lucide-react';
import { useEditor } from './editor-context';

type Level = 'ok' | 'warn' | 'over';

const LEVEL_TEXT: Record<Level, string> = {
  ok: 'grün',
  warn: 'gelb',
  over: 'rot',
};

const de = (n: number) => n.toLocaleString('de-DE');

function Lamps({ level }: { level: Level }) {
  return (
    <span className="budget-lamps" aria-hidden="true">
      <i data-on={level === 'ok'} data-lamp="ok" />
      <i data-on={level === 'warn'} data-lamp="warn" />
      <i data-on={level === 'over'} data-lamp="over" />
    </span>
  );
}

function BudgetBar({ used, added, limit }: Record<string, number>) {
  const base = Math.min(100, ((used - added) / limit) * 100);
  const extra = Math.min(100 - base, (added / limit) * 100);
  return (
    <span className="budget-bar" aria-hidden="true">
      <span style={{ width: `${base}%` }} />
      <span className="budget-bar-added" style={{ width: `${extra}%` }} />
    </span>
  );
}

function NoBudget({ used }: { used: number }) {
  return (
    <span className="budget-light" data-level="none">
      <strong>Eckpunkte</strong> {de(used)} · kein Richtwert
    </span>
  );
}

function BudgetLight() {
  const { asset, derived } = useEditor();
  const { vertices: used, addedVertices: added } = derived;
  if (!asset.budget) return <NoBudget used={used} />;
  const { limit, label } = asset.budget;
  const ratio = used / limit;
  const level: Level = ratio >= 1 ? 'over' : ratio >= 0.8 ? 'warn' : 'ok';
  return (
    <div
      role="status"
      className="budget-light"
      data-level={level}
      aria-label={`Geometrie-Budget: ${LEVEL_TEXT[level]}, ${Math.round(ratio * 100)} Prozent`}
      title={`Richtwert ${label} laut Stilrichtlinie`}
    >
      <Lamps level={level} />
      <strong>Eckpunkte</strong>
      <BudgetBar used={used} added={added} limit={limit} />
      <span className="budget-numbers">
        {de(used)} / {de(limit)}
      </span>
      {added > 0 && (
        <span className="budget-added">
          Neu <b>+{de(added)}</b>
        </span>
      )}
    </div>
  );
}

function SaveButton() {
  const { derived, actions, ready, state } = useEditor();
  const saving = state.save.status === 'saving';
  return (
    <button
      type="button"
      className="primary"
      disabled={!derived.count || saving}
      onClick={() => void actions.save()}
      title={
        ready
          ? 'Änderungen in die Parameterdatei schreiben'
          : 'Nur mit lokalem Dev-Server'
      }
    >
      <Save size={14} aria-hidden="true" />
      {saving ? 'Speichert …' : 'Lokal speichern'}
    </button>
  );
}

function Title() {
  const { asset } = useEditor();
  const setup = /^wagen:bay(309|313|339)/.test(asset.id)
    ? asset.id.slice(6, 12)
    : [
          'wagen:bay351',
          'wagen:bay243',
          'wagen:bay349',
          'wagen:bay356',
          'wagen:bay358',
          'wagen:bay310',
          'wagen:sax15',
        ].includes(asset.id)
      ? asset.id.slice(6)
      : 'pwpost';
  return (
    <div className="editor-title">
      <h1>Asset-Editor</h1>
      <nav aria-label="Dev-Seiten">
        <a href="/asset-lab.html">Asset Lab</a>
        <span aria-hidden="true">·</span>
        <a href={'/asset-lab.html?setup=' + setup + '#viewport'}>Testgleis</a>
      </nav>
    </div>
  );
}

export function EditorHeader() {
  const { derived, ready } = useEditor();
  const n = derived.count;
  return (
    <header className="editor-header">
      <Title />
      <div className="editor-header-tools">
        <BudgetLight />
        <span className="change-count">
          {n} {n === 1 ? 'Änderung' : 'Änderungen'}
        </span>
        <SaveButton />
        <span
          className="service-dot"
          data-ready={ready}
          title={
            ready
              ? 'Dev-Server bereit'
              : 'Kein Dev-Server: Speichern nicht möglich'
          }
        />
      </div>
    </header>
  );
}
