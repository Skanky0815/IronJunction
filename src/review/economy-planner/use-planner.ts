import { useEffect, useMemo, useState } from 'react';
import type { Commodity } from '../../shared/types';
import { analyse } from './analysis';
import { loadLibrary, saveLibrary, type Library } from './draft-store';
import type { Draft } from './model';
import { sectionLoads, stationLoads } from './traffic';
import { warningsOf } from './warnings';

export type Selection = {
  kind: 'site' | 'station' | 'line';
  id: string;
} | null;

function useLibrary() {
  const [loaded] = useState(() => loadLibrary(window.localStorage));
  const [library, setLibrary] = useState<Library>(loaded);
  const [saved, setSaved] = useState(true);
  useEffect(() => {
    if (library !== loaded) setSaved(saveLibrary(window.localStorage, library));
  }, [library, loaded]);
  return { library, setLibrary, saved, problem: loaded.problem };
}

function evaluate(draft: Draft) {
  const analysis = analyse(draft);
  return {
    analysis,
    sections: sectionLoads(analysis),
    stations: stationLoads(analysis),
    warnings: warningsOf(draft.sites, analysis),
  };
}

export function usePlanner() {
  const { library, setLibrary, saved, problem } = useLibrary();
  const [selection, select] = useState<Selection>(null);
  const [filter, setFilter] = useState<Commodity[]>([]);
  const draft =
    library.drafts.find((d) => d.id === library.current) ?? library.drafts[0];
  const results = useMemo(() => evaluate(draft), [draft]);
  const update = (change: (draft: Draft) => Draft) =>
    setLibrary((l) => ({
      ...l,
      drafts: l.drafts.map((d) => (d.id === l.current ? change(d) : d)),
    }));
  const changeLibrary = (change: (library: Library) => Library) => {
    setLibrary(change);
    select(null);
    setFilter([]);
  };
  return {
    ...results,
    ...{ library, changeLibrary, saved, problem },
    ...{ draft, update, selection, select, filter, setFilter },
  };
}

export type Planner = ReturnType<typeof usePlanner>;
