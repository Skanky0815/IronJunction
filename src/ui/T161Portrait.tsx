import { placedT18, t18Plates } from '../rendering/t18-model';
import { useEffect, useRef, useState } from 'react';
import { placedT161Parts } from '../rendering/t161-model';
import { mountWagonPortrait } from '../rendering/g10-portrait';
import { portraitPlates } from '../rendering/loco-plates';
import { T161_NUMBER, T161_PLAQUES } from '../rendering/t161-drawing';
type PortraitProps = { number?: string; t18?: boolean };
export function T161Portrait({
  number = T161_NUMBER,
  t18 = false,
}: PortraitProps) {
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        t18 ? placedT18() : placedT161Parts(),
        portraitPlates(t18 ? t18Plates : T161_PLAQUES, number),
        () => setFailed(true),
      ),
    [number, t18],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label={`Seitenansicht: Preußische T ${t18 ? '18' : '16.1'}`}
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
