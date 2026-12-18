import { useEffect, useState } from 'react';
import { editorCatalogue } from './editor-catalogue';
import { buildIndexSlowly } from './editor-shared';
import type { SharedIndex } from './editor-shared';

let known: SharedIndex | null = null;

export function useSharedIndex() {
  const [index, setIndex] = useState(known);
  useEffect(() => {
    if (known) return;
    return buildIndexSlowly(editorCatalogue(), (built) => {
      known = built;
      setIndex(built);
    });
  }, []);
  return index;
}
