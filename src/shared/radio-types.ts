import type { CharacterId } from './characters';
import type { VoiceLine } from './voice-lines';
export type RadioRole = 'driver' | 'dispatcher' | 'industry' | 'inspector';
export type RadioTarget = {
  kind: 'vehicle' | 'signal' | 'industry';
  id: string;
};
export type RadioCall = {
  role: RadioRole;
  from: string;
  targets: RadioTarget[];
  speaker?: CharacterId;
  line?: VoiceLine;
  notice?: true;
};
