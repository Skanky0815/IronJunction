import { harbourTable } from './depot';
import { trackGroup } from '../markings';
export const markings = {
  openEnds: [
    'end6',
    harbourTable.rotorA,
    harbourTable.rotorB,
    harbourTable.entryNode,
    ...harbourTable.bays.flatMap((b) =>
      b.entryNode ? [b.node, b.entryNode] : [b.node],
    ),
  ],
  tracks: [
    ...trackGroup('passenger', 'p1', 'p2', 'p3', 'u1', 'p4', 'post'),
    ...trackGroup('goods', 'g1', 'g2', 'g3', 'g4', 'g5', 'g6'),
    ...trackGroup('cleaning', 'r1', 'r2', 'r3'),
    ...trackGroup('depot', 'bwz', 'shed', 'bwBypass', 'stall6', 'coal'),
    ...trackGroup('depot', 'bwA1', 'bwA2', 'bwU2', 'bwStutzen'),
    ...trackGroup('west', 'gx', 'gw'),
    ...trackGroup('east', 'gu', 'ga'),
  ],
};
