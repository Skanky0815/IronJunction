import { useEffect, useMemo, useRef, useState } from 'react';
import { testLevelTitles } from '../../test-levels/catalog';
import { requestedTestLevel } from '../../test-levels/requested';
import type { SceneEntry, SceneGroup } from './scene-filter';
import { filterScenes, SCENE_GROUPS, sceneGroup } from './scene-filter';

const GROUPS_KEY = 'ironjunction.sceneGroups';

function storedGroups(): SceneGroup[] {
  try {
    const raw = window.localStorage.getItem(GROUPS_KEY);
    if (raw) return JSON.parse(raw) as SceneGroup[];
  } catch {
    return ['wagen', 'sicht'];
  }
  return ['wagen', 'sicht'];
}

function storeGroups(groups: SceneGroup[]) {
  try {
    window.localStorage.setItem(GROUPS_KEY, JSON.stringify(groups));
  } catch {
    return;
  }
}

export function openScene(level: string) {
  const params = new URLSearchParams(window.location.search);
  params.delete('station');
  params.delete('tutorial');
  if (level && level !== 'kleinwalde' && level !== 'westhafen')
    params.set('testebene', level);
  else params.delete('testebene');
  if (level === 'kleinwalde' || level === 'westhafen')
    params.set('station', level);
  const query = params.toString();
  window.location.assign(`spiel.html${query ? `?${query}` : ''}`);
}

function useEntries(): SceneEntry[] {
  return useMemo(
    () =>
      testLevelTitles().map(([id, title]) => ({
        id,
        title,
        group: sceneGroup(id, title),
      })),
    [],
  );
}

function GroupToggles({
  groups,
  onChange,
}: {
  groups: SceneGroup[];
  onChange: (next: SceneGroup[]) => void;
}) {
  return (
    <div className="scene-menu-groups" role="group" aria-label="Ebenenarten">
      {SCENE_GROUPS.map(([g, label]) => (
        <button
          key={g}
          type="button"
          className="compact"
          aria-pressed={groups.includes(g)}
          onClick={() =>
            onChange(
              groups.includes(g)
                ? groups.filter((x) => x !== g)
                : [...groups, g],
            )
          }
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function SceneItem({ id, label }: { id: string; label: string }) {
  const current = (requestedTestLevel() ?? '') === id;
  return (
    <li>
      <button
        type="button"
        aria-current={current || undefined}
        onClick={() => openScene(id)}
      >
        {label}
      </button>
    </li>
  );
}

function SceneSection({
  label,
  entries,
}: {
  label: string;
  entries: SceneEntry[];
}) {
  if (!entries.length) return null;
  return (
    <li>
      <h4>{label}</h4>
      <ul>
        {entries.map((e) => (
          <SceneItem key={e.id} id={e.id} label={e.title.kind} />
        ))}
      </ul>
    </li>
  );
}

function SceneList({ entries }: { entries: SceneEntry[] }) {
  return (
    <ul className="scene-menu-list" aria-label="Szenen">
      <SceneItem id="" label="Falkenried · Rangierbahnhof" />
      <SceneItem id="westhafen" label="Westhafen · Hafenbahn" />
      <SceneItem id="kleinwalde" label="Kleinwalde · Endbahnhof" />
      {SCENE_GROUPS.map(([g, label]) => (
        <SceneSection
          key={g}
          label={label}
          entries={entries.filter((e) => e.group === g)}
        />
      ))}
      {!entries.length && <li className="scene-menu-empty">Keine Treffer.</li>}
    </ul>
  );
}

function useDismiss(onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const down = (e: PointerEvent) =>
      ref.current?.contains(e.target as Node) || onClose();
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('pointerdown', down);
    window.addEventListener('keydown', key);
    return () => {
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('keydown', key);
    };
  }, [onClose]);
  return ref;
}

function openFirst(shown: SceneEntry[]) {
  if (shown[0]) openScene(shown[0].id);
}

export function SceneMenu({ onClose }: { onClose: () => void }) {
  const entries = useEntries();
  const [query, setQuery] = useState('');
  const [groups, setGroups] = useState(storedGroups);
  const ref = useDismiss(onClose);
  const shown = filterScenes(entries, query, groups);
  return (
    <div
      className="scene-menu"
      ref={ref}
      role="dialog"
      aria-label="Szene wechseln"
    >
      <input
        type="search"
        autoFocus
        placeholder="Ebene suchen …"
        aria-label="Ebene suchen"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && openFirst(shown)}
      />
      <GroupToggles
        groups={groups}
        onChange={(next) => (setGroups(next), storeGroups(next))}
      />
      <SceneList entries={shown} />
    </div>
  );
}
