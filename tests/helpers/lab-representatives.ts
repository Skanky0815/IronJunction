import { vehicleKind } from '../../src/rendering/vehicle-kinds';
import { LAB_CATALOGUE } from '../../src/review/asset-lab-catalogue';

export function labRepresentatives() {
  const seen = new Set<string>();
  return Object.entries(LAB_CATALOGUE)
    .filter(([name, d]) => {
      if (d.category !== 'vehicle') return false;
      const v = d.vehicle?.();
      const kind = d.object?.type ?? (v && vehicleKind(v)) ?? v?.model ?? name;
      const key = `${kind}:${v?.brakeCab ? 'cab' : 'plain'}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .map(([key]) => key);
}
