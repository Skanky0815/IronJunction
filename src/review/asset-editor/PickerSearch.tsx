import { useMemo } from 'react';
import { editorCatalogue } from './editor-catalogue';
import { suggestions } from './picker-search';
import type { Suggestion } from './picker-search';
import { useOpenAsset } from './picker-open';

function usePartIds() {
  return useMemo(() => {
    const ids = new Map<string, string[]>();
    for (const a of editorCatalogue().filter((a) => a.editable)) {
      const variant = a.variants[0].id;
      const parts = a.parts(variant, a.params?.(variant) ?? null, {});
      ids.set(
        a.id,
        parts.filter((p) => p.shapes.length).map((p) => p.id),
      );
    }
    return ids;
  }, []);
}

function Suggestions(props: { found: Suggestion[] }) {
  const open = useOpenAsset();
  const assets = editorCatalogue();
  const choose = (s: Suggestion) =>
    open(
      assets.find((a) => a.id === s.asset)!,
      undefined,
      s.part ?? null,
    );
  return (
    <ul id="picker-suggestions" role="listbox">
      {props.found.map((s) => (
        <li key={s.key} role="option" aria-selected={false}>
          <button type="button" onClick={() => choose(s)}>
            {s.label}
          </button>
        </li>
      ))}
    </ul>
  );
}

export function SearchBox(props: {
  query: string;
  setQuery: (q: string) => void;
}) {
  const found = suggestions(editorCatalogue(), usePartIds(), props.query);
  return (
    <div className="picker-search">
      <input
        type="search"
        autoFocus
        role="combobox"
        aria-expanded={found.length > 0}
        aria-controls="picker-suggestions"
        aria-label="Asset oder Bauteil suchen"
        placeholder="Asset oder Bauteil suchen, z. B. PwPost oder cab-underplate"
        value={props.query}
        onChange={(e) => props.setQuery(e.target.value)}
      />
      {found.length > 0 && <Suggestions found={found} />}
    </div>
  );
}
