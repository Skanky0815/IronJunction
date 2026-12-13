import { EAST_SWITCH_X, LINE_LAYOUT, WEST_SWITCH_X } from './world-line-layout';
import type { Network } from '../shared/types';

type SwitchSpec = [string, string, string, [string, string], string];

const SWITCHES: SwitchSpec[] = [
  ['W01', 'a', 'west', ['g1w', 'ab'], 'g1w'],
  ['W02', 'bw', 'ab', ['ab2', 'g2w'], 'ab2'],
  ['W06', 'cw', 'cd2', ['cd', 'g2'], 'cd'],
  ['W09', 'd', 'de', ['g1e', 'cd2'], 'g1e'],
  ['W13', 'e', 'de', ['ef', 'sawLead'], 'ef'],
  ['W18', 'f', 'ef', ['east', 'mineLead'], 'east'],
  ['W08', 'b', 'ab2', ['g4', 'g3'], 'g3'],
  ['W10', 'depot', 'bwLead', ['dwwMid', 'shedLead'], 'dwwMid'],
  ['W20', 'standbySwitch', 'shedLead', ['shedTwo', 'standby'], 'shedTwo'],
  ['W14', 'depotRight', 'dwwMid', ['shed', 'coalLead'], 'shed'],
  ['W21', 'southSwitch', 'coalLead', ['smokebox', 'coal'], 'smokebox'],
  ['W11', 'mineJunction', 'mineLead', ['mine', 'mineSiding'], 'mine'],
  ['W19', 'sawJunction', 'sawLead', ['sawLogs', 'saw'], 'saw'],
  ['W04', 'c', 'cd', ['g4o', 'g3'], 'g3'],
  ['W03', 'g4East', 'g4o', ['g4', 'goodsShed'], 'g4'],
  ['W12', 'platformWest', 'g1x', ['g1', 'g0'], 'g1'],
  ['W05', 'platformEast', 'g1e', ['g1', 'g0'], 'g1'],
  ['W15', 'ekwEast', 'g1x', ['g1w', 'ekwSlip'], 'g1w'],
  ['W16', 'g2West', 'g2', ['g2w', 'ekwLead'], 'g2w'],
  ['W17', 'ekwSouth', 'bwLead', ['ekwLead', 'ekwSlip'], 'ekwLead'],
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
  [
    'Fo',
    'Falkenried Ost',
    1134,
    362,
    ['W03', 'W04', 'W05', 'W06', 'W09', 'W13', 'W18'],
  ],
  ['Bk', 'Blockstelle Lindenau', EAST_SWITCH_X + LINE_LAYOUT.block, 362, []],
  ['Bkw', 'Blockstelle Westhafen', WEST_SWITCH_X - LINE_LAYOUT.block, 362, []],
];

export function buildSwitches(): Network['switches'] {
  return SWITCHES.map(([id, nodeId, stem, branches, active]) => ({
    id,
    ...(['W10', 'W11', 'W14', 'W19', 'W20', 'W21'].includes(id)
      ? { hand: true }
      : {}),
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
