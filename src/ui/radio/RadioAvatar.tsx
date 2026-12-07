import {
  BadgeCheck,
  Building2,
  Factory,
  HardHat,
  Info,
  TriangleAlert,
} from 'lucide-react';
import type { AvatarKind } from './radio-view';

const AVATARS = {
  inspector: [BadgeCheck, 'Bahnaufsicht'],
  driver: [HardHat, 'Lokführer'],
  dispatcher: [Building2, 'Fahrdienstleiter'],
  industry: [Factory, 'Betrieb'],
  warning: [TriangleAlert, 'Warnung'],
  system: [Info, 'Betriebsmeldung'],
} as const;

export function RadioAvatar({ kind }: { kind: AvatarKind }) {
  const [Icon, label] = AVATARS[kind];
  return (
    <span className={`radio-avatar ${kind}`} role="img" aria-label={label}>
      <Icon size={18} aria-hidden="true" />
    </span>
  );
}
