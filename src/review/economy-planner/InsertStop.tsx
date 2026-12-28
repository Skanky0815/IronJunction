import { useState } from 'react';
import { insertNewStop, insertStop, stopChoices } from './insert';
import { lineId, type Draft } from './model';
import type { Planner } from './use-planner';

function NewStop({ add }: { add: (name: string) => void }) {
  const [name, setName] = useState('');
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (name.trim()) add(name.trim());
      }}
    >
      <input
        aria-label="Name des neuen Orts"
        placeholder="Oder neuer Ort"
        maxLength={40}
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <button>Einfügen</button>
    </form>
  );
}

function KnownStop(props: {
  choices: { id: string; name: string }[];
  add: (station: string) => void;
}) {
  const { choices, add } = props;
  return (
    <select
      aria-label="Vorhandenen Ort einfügen"
      value=""
      disabled={!choices.length}
      onChange={(e) => add(e.target.value)}
    >
      <option value="">Vorhandenen Ort wählen …</option>
      {choices.map((s) => (
        <option key={s.id} value={s.id}>
          {s.name}
        </option>
      ))}
    </select>
  );
}

export function InsertStop({ planner, id }: { planner: Planner; id: string }) {
  const { draft, update, select } = planner;
  const line = draft.lines.find((l) => lineId(l.a, l.b) === id);
  if (!line) return null;
  const choices = stopChoices(draft, line);
  const insert = (next: Draft, station: string) => {
    update(() => next);
    select({ kind: 'station', id: station });
  };
  return (
    <section className="insert-stop" aria-label="Zwischenstation einfügen">
      <h3>Zwischenstation einfügen</h3>
      <KnownStop
        choices={choices}
        add={(station) => insert(insertStop(draft, id, station), station)}
      />
      <NewStop
        add={(name) => {
          const next = insertNewStop(draft, id, name);
          insert(next, next.stations.at(-1)!.id);
        }}
      />
    </section>
  );
}
