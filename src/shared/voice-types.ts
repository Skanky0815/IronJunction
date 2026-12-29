import type { CharacterId } from './characters';

export type Dialect = 'falkenried' | 'standard';
export type VoiceLineId =
  | 'block-free'
  | 'train-announce'
  | 'shunt-distance'
  | 'shunt-start'
  | 'shunt-done'
  | 'shunt-route'
  | 'signal-halt'
  | 'pull-out-permit'
  | 'transfer-signal'
  | 'transfer-track'
  | 'route-mismatch'
  | 'missed-stop'
  | 'switch-wrong'
  | 'wagons-set-down'
  | 'wagons-parked'
  | 'shift-start'
  | 'stock-empty'
  | 'stock-full'
  | 'stock-resumed'
  | 'pickup-ready'
  | 'stock-worthwhile'
  | 'yard-crowded'
  | 'shunt-blocked'
  | 'shunt-resumed'
  | 'service-water'
  | 'service-coal'
  | 'service-sand'
  | 'service-deslag'
  | 'service-repair'
  | 'service-smokebox'
  | 'engine-warning'
  | 'engine-dead'
  | 'workshop-free'
  | 'workshop-start'
  | 'quarry-loading'
  | 'cargo-loading'
  | 'cargo-loaded'
  | 'cargo-unloaded'
  | 'cargo-unloading'
  | 'closing-time'
  | 'waiting-for-train'
  | 'fine'
  | 'station-full'
  | 'line-busy'
  | 'train-accepted'
  | 'train-offer';
export type VoiceLine = { id: VoiceLineId; vars: Record<string, string> };
export type Vars = Record<string, string>;
export type Variant = Record<Dialect, (v: Vars) => string>;
export type LineTable = Partial<
  Record<VoiceLineId, Partial<Record<CharacterId | '*', Variant>>>
>;

const WORDS = [
  'null',
  'ein',
  'zwei',
  'drei',
  'vier',
  'fünf',
  'sechs',
  'sieben',
  'acht',
  'neun',
  'zehn',
  'elf',
  'zwölf',
];

export function countWord(n: number, dialect: Dialect) {
  if (dialect === 'falkenried' && n === 2) return 'zwee';
  return WORDS[n] ?? String(n);
}

export const same = (text: (v: Vars) => string): Variant => ({
  standard: text,
  falkenried: text,
});
