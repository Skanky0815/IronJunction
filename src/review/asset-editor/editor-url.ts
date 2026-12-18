export type EditorLocation = {
  asset: string | null;
  variant: string | null;
  part: string | null;
};
export function readLocation(search = location.search): EditorLocation {
  const q = new URLSearchParams(search);
  return {
    asset: q.get('asset'),
    variant: q.get('variante'),
    part: q.get('teil'),
  };
}
export function writeLocation(next: EditorLocation) {
  const q = new URLSearchParams();
  if (next.asset) q.set('asset', next.asset);
  if (next.variant) q.set('variante', next.variant);
  if (next.part) q.set('teil', next.part);
  const query = q.toString();
  history.replaceState(
    null,
    '',
    `${location.pathname}${query ? `?${query}` : ''}`,
  );
}
