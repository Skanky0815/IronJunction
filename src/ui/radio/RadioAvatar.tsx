import {
  BadgeCheck,
  Building2,
  Factory,
  HardHat,
  Info,
  TriangleAlert,
} from 'lucide-react';
import type { AvatarKind } from './radio-view';
import { portraitOf } from './portraits';
import { CHARACTERS } from '../../shared/characters';
import type { CharacterId } from '../../shared/characters';

const AVATARS = {
  inspector: [BadgeCheck, 'Bahnaufsicht'],
  shunter: [HardHat, 'Rangierer'],
  driver: [HardHat, 'Lokführer'],
  dispatcher: [Building2, 'Fahrdienstleiter'],
  industry: [Factory, 'Betrieb'],
  warning: [TriangleAlert, 'Warnung'],
  system: [Info, 'Betriebsmeldung'],
} as const;

export function RadioAvatar({
  kind,
  speaker,
}: {
  kind: AvatarKind;
  speaker?: CharacterId;
}) {
  const [Icon, label] = AVATARS[kind];
  const portrait = portraitOf(speaker);
  if (portrait && speaker)
    return (
      <img
        className={`radio-avatar portrait ${kind}`}
        src={portrait}
        alt={CHARACTERS[speaker].name}
        loading="lazy"
      />
    );
  return (
    <span className={`radio-avatar ${kind}`} role="img" aria-label={label}>
      <Icon size={18} aria-hidden="true" />
    </span>
  );
}
