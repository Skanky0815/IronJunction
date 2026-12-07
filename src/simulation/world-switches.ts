import { EAST_SWITCH_X, LINE_LAYOUT, WEST_SWITCH_X } from './world-line-layout';
import type { Network } from '../shared/types';

type SwitchSpec = [string, string, string, [string, string], string];

const SWITCHES: SwitchSpec[] = [
  ['W01', 'a', 'west', ['g1w', 'ab'], 'g1w'],
  ['W02', 'bw', 'ab', ['ab2', 'g2w'], 'ab2'],
  ['W03', 'cw', 'cd2', ['cd', 'g2'], 'cd'],
  ['W04', 'd', 'de', ['g1e', 'cd2'], 'g1e'],
  ['W05', 'e', 'de', ['ef', 'sawLead'], 'ef'],
  ['W06', 'f', 'ef', ['east', 'mineLead'], 'east'],
  ['W08', 'b', 'ab2', ['g4', 'g3'], 'g3'],
  ['W10', 'depot', 'bwLead', ['dwwMid', 'shedTwo'], 'dwwMid'],
  ['W14', 'depotRight', 'dwwMid', ['shed', 'coal'], 'shed'],
  ['W11', 'mineJunction', 'mineLead', ['mine', 'mineSiding'], 'mine'],
  ['W19', 'sawJunction', 'sawLead', ['sawLogs', 'saw'], 'saw'],
  ['W09', 'c', 'cd', ['g4o', 'g3'], 'g3'],
  ['W18', 'g4East', 'g4o', ['g4', 'goodsShed'], 'g4'],
  ['W12', 'platformWest', 'g1x', ['g1', 'g0'], 'g1'],
  ['W13', 'platformEast', 'g1e', ['g1', 'g0'], 'g1'],
  ['W15', 'ekwWest', 'g1w', ['g1x', 'ekwSlip'], 'g1x'],
  ['W16', 'g2West', 'g2', ['g2w', 'ekwLead'], 'g2w'],
  ['W17', 'ekwNorth', 'ekwLead', ['bwLead', 'ekwSlip'], 'bwLead'],
];

type InterlockingSpec = [string, string, number, number, string[]];

const INTERLOCKINGS: InterlockingSpec[] = [
  [
    'Fw',
    'Falkenried West',
    392,
    362,
    ['W01', 'W12', 'W02', 'W08', 'W15', 'W16', 'W17'],
  ],
  ['Fo', 'Falkenried Ost', 1105, 360, ['W03', 'W04', 'W13', 'W09', 'W18']],
  ['Ai', 'Anschlüsse Industrie', 1300, 362, ['W05', 'W06']],
  ['Bk', 'Blockstelle Lindenau', EAST_SWITCH_X + LINE_LAYOUT.block, 362, []],
  ['Bkw', 'Blockstelle Westhafen', WEST_SWITCH_X - LINE_LAYOUT.block, 362, []],
];

export function buildSwitches(): Network['switches'] {
  return SWITCHES.map(([id, nodeId, stem, branches, active]) => ({
    id,
    ...(['W10', 'W11', 'W14', 'W19'].includes(id) ? { hand: true } : {}),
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
