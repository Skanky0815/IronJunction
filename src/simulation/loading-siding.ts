export function loadingSiding(edgeId: string) {
  if (edgeId === 'coal2') return 'coal';
  if (edgeId === 'k3') return 'k2';
  if (edgeId === 'k1a') return 'k1';
  return edgeId === 'f1a' ? 'f1' : edgeId;
}
