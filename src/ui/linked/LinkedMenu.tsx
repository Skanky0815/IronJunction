import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { linkedCode, linkedUrl } from '../../application/linked-request';
import { throughCategories } from '../../simulation/linked-schedule';
import { levelData } from '../../levels/catalog';
import { playableLevels } from '../../levels/playable';
import {
  linkedMatches,
  type LinkedMatch,
} from '../../persistence/linked-store';
import { linkedPairs, type LinkedPair } from '../../levels/network/linked-pair';
import { isStationKey } from '../../shared/district';
import type { AppCtx } from '../app/derive';
import { unsaved } from '../menu/menu-actions';

const nameOf = (id: string) =>
  isStationKey(id) ? levelData(id).station.name : id;
const go = (code: string | null, station: string | null, partner?: string) =>
  location.assign(linkedUrl(code, station, partner).href);

function useMatches() {
  const [matches, setMatches] = useState<LinkedMatch[]>([]);
  useEffect(() => {
    linkedMatches().then(setMatches, () => setMatches([]));
  }, []);
  return matches;
}

function JoinForm() {
  const [input, setInput] = useState('');
  const code = linkedCode(input);
  return (
    <form
      className="linked-join"
      onSubmit={(event) => {
        event.preventDefault();
        if (code) go(code, null);
      }}
    >
      <label htmlFor="linked-code">Einladungscode</label>
      <div>
        <input
          id="linked-code"
          value={input}
          maxLength={6}
          autoComplete="off"
          onChange={(event) => setInput(event.target.value.toUpperCase())}
        />
        <button type="submit" className="primary" disabled={!code}>
          Beitreten
        </button>
      </div>
    </form>
  );
}

function StationButtons({ pair }: { pair: LinkedPair }) {
  return pair.map(({ id }, i) => (
    <button
      key={id}
      type="button"
      className="secondary"
      onClick={() => go(null, id, pair[1 - i].id)}
    >
      {nameOf(id)} übernehmen
    </button>
  ));
}

function Services({ pair }: { pair: LinkedPair }) {
  const categories = throughCategories(
    levelData(pair[0].id),
    levelData(pair[1].id),
  );
  return (
    <p>
      {categories.length
        ? 'Eigene Übergaben und durchgehende Züge (' +
          categories.join(', ') +
          ')'
        : 'Eigene Übergaben, getrennte Fahrpläne'}
    </p>
  );
}

function CreateButtons() {
  const pairs = linkedPairs(playableLevels());
  const [index, setIndex] = useState(0);
  const pair = pairs[index];
  if (!pair) return null;
  return (
    <div className="linked-create">
      <h3>Neue Partie</h3>
      <label htmlFor="linked-pair">Strecke</label>
      <select
        id="linked-pair"
        value={index}
        onChange={(event) => setIndex(Number(event.target.value))}
      >
        {pairs.map(([a, b], i) => (
          <option key={a.id + '-' + b.id} value={i}>
            {nameOf(a.id)} ↔ {nameOf(b.id)}
          </option>
        ))}
      </select>
      <Services pair={pair} />
      <StationButtons pair={pair} />
    </div>
  );
}

function RecentMatches() {
  const matches = useMatches();
  if (!matches.length) return null;
  return (
    <div className="linked-create">
      <h3>Fortsetzen</h3>
      {matches.map(({ code, station }) => (
        <button
          key={code + station}
          type="button"
          className="secondary"
          onClick={() => go(code, station)}
        >
          {nameOf(station)} · Partie {code}
        </button>
      ))}
    </div>
  );
}

export function LinkedMenu({
  ctx,
  onBack,
}: {
  ctx: AppCtx;
  onBack: () => void;
}) {
  const pause = ctx.ui.menu.menu === 'pause';
  return (
    <div className="linked-menu">
      <h2>Gemeinsam spielen</h2>
      <p>
        Wähle die gemeinsame Strecke und übernimm einen der beiden Bahnhöfe.
      </p>
      {pause && unsaved(ctx) && (
        <p role="status">
          Ungespeicherte Änderungen der laufenden Partie gehen verloren.
        </p>
      )}
      <JoinForm />
      <CreateButtons />
      <RecentMatches />
      <button type="button" className="secondary compact" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" />
        Zurück
      </button>
    </div>
  );
}
