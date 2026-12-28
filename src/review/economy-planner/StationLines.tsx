import { useState } from 'react';
import { AmountInput } from './AmountInput';
import { BASE_LINES } from './base-network';
import { addLine, releaseLine, removeLine, restoreLine } from './draft';
import type { Line, PortalState } from './model';
import { STATION_NAMES } from './names';
import { hasLevel } from './portals';
import type { Planner } from './use-planner';

const START_KM = 5;

const farEnd = (line: Line, id: string) => (line.a === id ? line.b : line.a);

function nameOf(planner: Planner, id: string) {
  return planner.analysis.network.stations.find((s) => s.id === id)!.name;
}

function portalName({ name, freight }: PortalState) {
  return freight ? name : `${name}, nur Personenverkehr`;
}

function LineRow(props: { planner: Planner; line: Line; name: string }) {
  const { planner, line, name } = props;
  const change = line.planned ? removeLine : releaseLine;
  return (
    <li>
      <button
        className="link"
        onClick={() => planner.select({ kind: 'line', id: line.id })}
      >
        {name}
      </button>
      <span>
        {line.incomplete ? 'Gegenportal fehlt' : `${line.meters / 1000} km`}
      </span>
      {(line.planned || !line.incomplete) && (
        <button
          aria-label={`Strecke nach ${name} lösen`}
          onClick={() => planner.update((d) => change(d, line.id))}
        >
          Lösen
        </button>
      )}
    </li>
  );
}

function ReleasedRow(props: { planner: Planner; line: Line; name: string }) {
  const { planner, line, name } = props;
  const blocked = restoreLine(planner.draft, line.id) === planner.draft;
  return (
    <li>
      <span>{name}</span>
      <span>gelöst</span>
      <button
        disabled={blocked}
        title={blocked ? 'Ein Portal ist inzwischen belegt' : undefined}
        aria-label={`Strecke nach ${name} wiederherstellen`}
        onClick={() => planner.update((d) => restoreLine(d, line.id))}
      >
        Wiederherstellen
      </button>
    </li>
  );
}

type Target = { key: string; station: string; portal?: string; name: string };

function targets(planner: Planner, id: string): Target[] {
  const { stations, lines, portals } = planner.analysis.network;
  const linked = lines
    .filter((l) => !l.incomplete && (l.a === id || l.b === id))
    .map((l) => farEnd(l, id));
  return stations
    .filter((s) => s.id !== id && !linked.includes(s.id))
    .flatMap((s): Target[] =>
      hasLevel(s.id)
        ? portals
            .filter((p) => p.station === s.id && !p.line)
            .map((p) => ({
              key: p.id,
              station: s.id,
              portal: p.id,
              name: `${s.name} · Portal ${portalName(p)}`,
            }))
        : [
            {
              key: s.id,
              station: s.id,
              name: `${s.name} (${STATION_NAMES[s.kind]})`,
            },
          ],
    );
}

function OwnPortal(props: {
  free: PortalState[];
  value: string;
  set: (id: string) => void;
}) {
  const { free, value, set } = props;
  return (
    <label>
      Eigenes Portal
      <select value={value} onChange={(e) => set(e.target.value)}>
        {free.map((p) => (
          <option key={p.id} value={p.id}>
            {portalName(p)}
          </option>
        ))}
      </select>
    </label>
  );
}

function TargetSelect(props: {
  options: Target[];
  disabled: boolean;
  connect: (target: Target) => void;
}) {
  const { options, disabled, connect } = props;
  return (
    <select
      aria-label="Mit freiem Portal verbinden"
      value=""
      disabled={disabled || !options.length}
      onChange={(e) => {
        const target = options.find((t) => t.key === e.target.value);
        if (target) connect(target);
      }}
    >
      <option value="">
        {options.length ? 'Verbinden mit …' : 'Kein freies Portal im Netz'}
      </option>
      {options.map((t) => (
        <option key={t.key} value={t.key}>
          {t.name}
        </option>
      ))}
    </select>
  );
}

function Connect({ planner, id }: { planner: Planner; id: string }) {
  const [km, setKm] = useState(START_KM);
  const [wanted, setWanted] = useState('');
  const free = planner.analysis.network.portals.filter(
    (p) => p.station === id && !p.line,
  );
  const own = free.find((p) => p.id === wanted) ?? free[0];
  if (hasLevel(id) && !own)
    return <p>Alle Portale belegt. Zum Umplanen erst eine Strecke lösen.</p>;
  const connect = (t: Target) => {
    const portals = [own?.id, t.portal].filter((p) => p !== undefined);
    const line = { a: id, b: t.station, meters: km * 1000, portals };
    planner.update((d) => addLine(d, line));
  };
  const options = targets(planner, id);
  return (
    <>
      {own && <OwnPortal free={free} value={own.id} set={setWanted} />}
      <div className="connect-row">
        <TargetSelect {...{ options, connect }} disabled={km <= 0} />
        <AmountInput label="Streckenlänge" value={km} onChange={setKm} />
        km
      </div>
    </>
  );
}

export function StationLines(props: { planner: Planner; id: string }) {
  const { planner, id } = props;
  const at = (line: Line) => line.a === id || line.b === id;
  const own = planner.analysis.network.lines.filter(at);
  const released = BASE_LINES.filter(
    (l) => at(l) && planner.draft.released.includes(l.id),
  );
  const row = (line: Line) => ({
    planner,
    line,
    name: nameOf(planner, farEnd(line, id)),
  });
  return (
    <section className="station-lines" aria-label="Strecken der Station">
      <h3>Strecken</h3>
      {!own.length && <p className="is-problem">Noch nicht angeschlossen</p>}
      <ul>
        {own.map((line) => (
          <LineRow key={line.id} {...row(line)} />
        ))}
        {released.map((line) => (
          <ReleasedRow key={line.id} {...row(line)} />
        ))}
      </ul>
      <Connect planner={planner} id={id} />
    </section>
  );
}
