import { findRegion } from '../../levels/regions';
import { CHARACTERS } from '../../shared/characters';
import { RadioAvatar } from '../radio/RadioAvatar';

export function StationContact({ id }: { id: string }) {
  const speaker = findRegion(id)?.places[id]?.dispatcher;
  if (!speaker) return null;
  const { name, role } = CHARACTERS[speaker];
  return (
    <div className="station-contact">
      <RadioAvatar kind="dispatcher" speaker={speaker} />
      <div>
        <b>{name}</b>
        <small>{role}</small>
      </div>
    </div>
  );
}
