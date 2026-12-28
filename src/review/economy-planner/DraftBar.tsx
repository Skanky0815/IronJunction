import { useRef, useState } from 'react';
import { baseDraft, emptyDraft, nextId } from './draft';
import { exportDraft, importDraft } from './draft-format';
import type { Library } from './draft-store';
import type { Draft } from './model';
import type { Planner } from './use-planner';

function add(library: Library, make: (id: string) => Draft): Library {
  const draft = make(nextId('entwurf-', library.drafts));
  return { drafts: [...library.drafts, draft], current: draft.id };
}

function remove(library: Library, id: string): Library {
  const drafts = library.drafts.filter((d) => d.id !== id);
  return { drafts, current: drafts[0].id };
}

function download(draft: Draft) {
  const blob = new Blob([exportDraft(draft)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${draft.name.replace(/[^\p{L}\p{N}]+/gu, '-')}.wirtschaft.json`;
  link.click();
  URL.revokeObjectURL(url);
}

function DraftPicker({ planner }: { planner: Planner }) {
  const { library, changeLibrary } = planner;
  return (
    <label>
      Entwurf
      <select
        value={library.current}
        onChange={(e) => {
          const current = e.target.value;
          changeLibrary((l) => ({ ...l, current }));
        }}
      >
        {library.drafts.map((d) => (
          <option key={d.id} value={d.id}>
            {d.name}
          </option>
        ))}
      </select>
    </label>
  );
}

function DraftName({ planner }: { planner: Planner }) {
  const { draft, update } = planner;
  return (
    <label>
      Name
      <input
        key={draft.id}
        defaultValue={draft.name}
        maxLength={80}
        onChange={(e) => {
          const name = e.target.value.trim();
          if (name) update((d) => ({ ...d, name }));
        }}
      />
    </label>
  );
}

function NewDrafts({ planner }: { planner: Planner }) {
  const { changeLibrary, draft } = planner;
  const create = (make: (id: string) => Draft) => () =>
    changeLibrary((l) => add(l, make));
  return (
    <>
      <button onClick={create((id) => baseDraft(id, 'Neuer Entwurf'))}>
        Neu aus Bestand
      </button>
      <button onClick={create((id) => emptyDraft(id, 'Leeres Netz'))}>
        Neu ohne Betriebe
      </button>
      <button
        onClick={create((id) => ({
          ...structuredClone(draft),
          id,
          name: `${draft.name} (Kopie)`,
        }))}
      >
        Duplizieren
      </button>
    </>
  );
}

function DeleteDraft({ planner }: { planner: Planner }) {
  const { library, changeLibrary, draft } = planner;
  return (
    <button
      disabled={library.drafts.length < 2}
      onClick={() => {
        if (window.confirm(`Entwurf „${draft.name}“ löschen?`))
          changeLibrary((l) => remove(l, draft.id));
      }}
    >
      Löschen
    </button>
  );
}

async function readFile(
  file: File,
  planner: Planner,
  report: (problem: string | null) => void,
) {
  try {
    const draft = importDraft(await file.text());
    planner.changeLibrary((l) => add(l, (id) => ({ ...draft, id })));
    report(null);
  } catch (error) {
    report((error as Error).message);
  }
}

function Exchange(props: {
  planner: Planner;
  report: (problem: string | null) => void;
}) {
  const { planner, report } = props;
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <button onClick={() => download(planner.draft)}>Exportieren</button>
      <button onClick={() => input.current?.click()}>Importieren</button>
      <input
        ref={input}
        hidden
        type="file"
        aria-label="Entwurf importieren"
        accept="application/json,.json"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) void readFile(file, planner, report);
        }}
      />
    </>
  );
}

export function DraftBar({ planner }: { planner: Planner }) {
  const [problem, setProblem] = useState(planner.problem ?? null);
  return (
    <header className="draft-bar">
      <h1>Wirtschaftsplaner</h1>
      <DraftPicker planner={planner} />
      <DraftName planner={planner} />
      <NewDrafts planner={planner} />
      <DeleteDraft planner={planner} />
      <Exchange planner={planner} report={setProblem} />
      <span className="save-state">
        {planner.saved
          ? 'Im Browser gespeichert'
          : 'Speichern im Browser nicht möglich, bitte exportieren'}
      </span>
      {problem && (
        <p role="alert">
          {problem} <button onClick={() => setProblem(null)}>Schließen</button>
        </p>
      )}
    </header>
  );
}
