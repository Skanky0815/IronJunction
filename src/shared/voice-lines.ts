import { SERVICE_LINES } from './voice-service';
import type { CharacterId } from './characters';
import type { Dialect, LineTable, VoiceLine } from './voice-types';
import { OPERATION_LINES } from './voice-operations';
import { DRIVER_LINES } from './voice-drivers';
import { INDUSTRY_LINES } from './voice-industry';
import { CLOSING_LINES } from './voice-closing';
import { INSPECTOR_LINES } from './voice-inspector';
import { NEIGHBOUR_LINES } from './voice-neighbours';

export type { Dialect, VoiceLine, VoiceLineId } from './voice-types';
export { countWord } from './voice-types';

const LINES: LineTable = {
  ...DRIVER_LINES,
  ...SERVICE_LINES,
  ...OPERATION_LINES,
  ...NEIGHBOUR_LINES,
  ...INDUSTRY_LINES,
  ...CLOSING_LINES,
  ...INSPECTOR_LINES,
};

const REGIONAL: Record<string, Dialect> = {
  westhafen: 'falkenried',
  kw: 'falkenried',
  falkenried: 'falkenried',
};

export const regionalDialect = (stationId: string | undefined): Dialect =>
  (stationId && REGIONAL[stationId]) || 'standard';

export function voiceText(
  line: VoiceLine | undefined,
  speaker: CharacterId | undefined,
  dialect: Dialect,
) {
  if (!line) return null;
  const variants = LINES[line.id] ?? {};
  const variant = (speaker && variants[speaker]) ?? variants['*'];
  return variant ? variant[dialect](line.vars) : null;
}

export const isVoiceLine = (line: unknown): line is VoiceLine =>
  !!line &&
  typeof line === 'object' &&
  Object.hasOwn(LINES, (line as VoiceLine).id) &&
  !!(line as VoiceLine).vars &&
  typeof (line as VoiceLine).vars === 'object' &&
  Object.values((line as VoiceLine).vars).every((v) => typeof v === 'string');
