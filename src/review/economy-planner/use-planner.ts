import { useEffect, useMemo, useState } from 'react';
import type { Commodity } from '../../shared/types';
import { analyse } from './analysis';
import { loadLibrary, saveLibrary, type Library } from './draft-store';
import type { Draft } from './model';
import { regionAt, sceneOf } from './regions';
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

function useScene(draft: Draft, results: ReturnType<typeof evaluate>) {
  const [open, openRegion] = useState<string | null>(null);
  const region = draft.regions?.find((r) => r.hub === open) ?? null;
  const inScope = (station: string) =>
    !region || region.stations.includes(station);
  const { stations, sections } = results;
  const scene = useMemo(
    () => sceneOf(draft, region?.hub ?? null, stations, sections),
    [draft, region, stations, sections],
  );
  return { region, openRegion, inScope, scene };
}

function stationOf(draft: Draft, selection: Selection) {
  if (selection?.kind === 'site')
    return draft.sites.find((s) => s.id === selection.id)?.station;
  return selection?.kind === 'station' ? selection.id : undefined;
}

function useSelection(draft: Draft, openRegion: (hub: string | null) => void) {
  const [selection, setSelection] = useState<Selection>(null);
  const select = (next: Selection) => {
    setSelection(next);
    const station = stationOf(draft, next);
    if (station && draft.stations.some((s) => s.id === station))
      openRegion(regionAt(draft, station)?.hub ?? null);
  };
  return { selection, select };
}

export function usePlanner() {
  const { library, setLibrary, saved, problem } = useLibrary();
  const [filter, setFilter] = useState<Commodity[]>([]);
  const draft =
    library.drafts.find((d) => d.id === library.current) ?? library.drafts[0];
  const results = useMemo(() => evaluate(draft), [draft]);
  const { scene, ...regions } = useScene(draft, results);
  const { selection, select } = useSelection(draft, regions.openRegion);
  const update = (change: (draft: Draft) => Draft) =>
    setLibrary((l) => ({
      ...l,
      drafts: l.drafts.map((d) => (d.id === l.current ? change(d) : d)),
    }));
  const changeLibrary = (change: (library: Library) => Library) => {
    setLibrary(change);
    select(null);
    regions.openRegion(null);
    setFilter([]);
  };
  return {
    ...results,
    ...regions,
    scene,
    ...{ library, changeLibrary, saved, problem },
    ...{ draft, update, selection, select, filter, setFilter },
  };
}

export type Planner = ReturnType<typeof usePlanner>;
