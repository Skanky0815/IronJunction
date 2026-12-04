import type { Network } from '../shared/types';

type SwitchSpec = [string, string, string, [string, string], string];

const SWITCHES: SwitchSpec[] = [
  ['W01', 'a', 'west', ['g1w', 'ab'], 'g1w'],
  ['W02', 'bw', 'ab', ['ab2', 'g2'], 'ab2'],
  ['W03', 'cw', 'cd2', ['cd', 'g2'], 'cd'],
  ['W04', 'd', 'de', ['g1e', 'cd2'], 'g1e'],
  ['W05', 'e', 'de', ['ef', 'saw'], 'ef'],
  ['W06', 'f', 'ef', ['east', 'mineLead'], 'east'],
  ['W07', 'west', 'west', ['lead', 'depot'], 'lead'],
  ['W08', 'b', 'ab2', ['g4', 'g3'], 'g3'],
  ['W10', 'depot', 'depot', ['shed', 'coal'], 'shed'],
  ['W11', 'mineJunction', 'mineLead', ['mine', 'mineSiding'], 'mine'],
  ['W09', 'c', 'cd', ['g4', 'g3'], 'g3'],
  ['W12', 'platformWest', 'g1w', ['g1', 'g0'], 'g1'],
  ['W13', 'platformEast', 'g1e', ['g1', 'g0'], 'g1'],
];

type InterlockingSpec = [string, string, number, number, string[]];

const INTERLOCKINGS: InterlockingSpec[] = [
  ['Fw', 'Falkenried West', 330, 360, ['W01', 'W12', 'W02', 'W08']],
  ['Fo', 'Falkenried Ost', 1105, 360, ['W03', 'W04', 'W13', 'W09']],
  ['Ai', 'Anschlüsse Industrie', 1300, 362, ['W05', 'W06']],
  ['Bw', 'Lokstation West', 35, 365, ['W07']],
  ['Bk', 'Blockstelle Lindenau', 2190, 362, []],
  ['Bkw', 'Blockstelle Westhafen', -330, 362, []],
];

export function buildSwitches(): Network['switches'] {
  return SWITCHES.map(([id, nodeId, stem, branches, active]) => ({
    id,
    ...(id === 'W10' || id === 'W11' ? { hand: true } : {}),
    nodeId,
    stem,
    branches: [branches[0], branches[1]],
    active,
  }));
}

export function buildInterlockings(): Network['interlockings'] {
  return INTERLOCKINGS.map(([id, name, x, y, switchIds]) => ({
    id,
    name,
    point: { x, y },
    switchIds: [...switchIds],
  }));
}
