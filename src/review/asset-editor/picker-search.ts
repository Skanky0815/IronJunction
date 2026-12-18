import type { EditorAsset, EditorCategory } from './editor-assets';

export type Suggestion = {
  key: string;
  label: string;
  asset: string;
  part?: string;
};
const MAX = 8;

function partSuggestions(
  assets: EditorAsset[],
  partIds: Map<string, string[]>,
  q: string,
) {
  return assets.flatMap((a) =>
    (partIds.get(a.id) ?? [])
      .filter((id) => id.toLowerCase().includes(q))
      .map((id) => ({
        key: `${a.id}/${id}`,
        label: `${a.mark} · Teil ${id}`,
        asset: a.id,
        part: id,
      })),
  );
}

export function suggestions(
  assets: EditorAsset[],
  partIds: Map<string, string[]>,
  query: string,
): Suggestion[] {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  const byAsset = assets
    .filter((a) => `${a.label} ${a.mark} ${a.id}`.toLowerCase().includes(q))
    .sort((a, b) => Number(b.available) - Number(a.available))
    .map((a) => ({ key: a.id, label: a.label, asset: a.id }));
  return [...partSuggestions(assets, partIds, q), ...byAsset].slice(0, MAX);
}

export function categoryAssets(
  assets: EditorAsset[],
  category: EditorCategory,
  query: string,
) {
  const q = query.trim().toLowerCase();
  return assets.filter(
    (a) =>
      a.category === category &&
      (!q || `${a.label} ${a.id}`.toLowerCase().includes(q)),
  );
}
