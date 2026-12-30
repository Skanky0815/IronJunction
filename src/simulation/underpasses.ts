import { heightAt } from './track-height';
import { findCrossingsIn } from './trackwork-crossings';
import type { Network } from '../shared/types';

const HEADROOM = 3;

export type Underpass = { under: string; over: string };

export function underpasses(network: Network): Underpass[] {
  const edges = Object.values(network.edges).filter((e) => e.geometry.profile);
  return findCrossingsIn(edges).flatMap(({ members: [a, b] }) => {
    const [ha, hb] = [a, b].map((m) =>
      heightAt(network.edges[m.edgeId].geometry, m.distance),
    );
    if (Math.abs(ha - hb) < HEADROOM) return [];
    const [under, over] = ha < hb ? [a, b] : [b, a];
    return [{ under: under.edgeId, over: over.edgeId }];
  });
}
