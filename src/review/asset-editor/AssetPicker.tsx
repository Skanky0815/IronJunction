import { X } from 'lucide-react';
import { useState } from 'react';
import { useEditor } from './editor-context';
import { CATEGORIES } from './editor-assets';
import type { EditorCategory } from './editor-assets';
import { editorCatalogue } from './editor-catalogue';
import { categoryAssets } from './picker-search';
import { SearchBox } from './PickerSearch';
import { Tile } from './PickerTile';

const TILE_LIMIT = 48;

function Tabs(props: {
  category: EditorCategory;
  set: (c: EditorCategory) => void;
}) {
  return (
    <div className="picker-tabs" role="tablist">
      {CATEGORIES.map((c) => (
        <button
          key={c.id}
          type="button"
          role="tab"
          aria-selected={c.id === props.category}
          onClick={() => props.set(c.id)}
        >
          {c.label}
        </button>
      ))}
    </div>
  );
}

function Head() {
  const { view } = useEditor();
  return (
    <div className="picker-head">
      <h2>Asset wählen</h2>
      <button
        type="button"
        className="icon"
        aria-label="Schließen"
        onClick={() => view.set({ picker: false })}
      >
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  );
}

export function AssetPicker() {
  const { asset } = useEditor();
  const [category, setCategory] = useState<EditorCategory>(asset.category);
  const [query, setQuery] = useState('');
  const list = categoryAssets(editorCatalogue(), category, query);
  const more = list.length - TILE_LIMIT;
  return (
    <div
      className="overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Asset wählen"
    >
      <div className="overlay-card picker">
        <Head />
        <SearchBox query={query} setQuery={setQuery} />
        <Tabs category={category} set={setCategory} />
        <ul className="asset-tiles">
          {list.slice(0, TILE_LIMIT).map((a) => (
            <Tile key={a.id} asset={a} />
          ))}
        </ul>
        {more > 0 && <p className="hint">{more} weitere – Suche verfeinern.</p>}
      </div>
    </div>
  );
}
