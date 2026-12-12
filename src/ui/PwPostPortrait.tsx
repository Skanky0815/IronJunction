import { coachPlates } from '../rendering/coach-plates';
import { useEffect, useRef, useState } from 'react';
import { placedPwPostParts } from '../rendering/pwpost-model';
import { mountWagonPortrait } from '../rendering/g10-portrait';
export function PwPostPortrait({ load = 0 }: { load?: number }) {
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        placedPwPostParts(0, 0, load > 0),
        [
          coachPlates.pwpost,
          ['2678', -3.49, 3.18],
          ['Erfurt · PwPost', -0.5, 1.22],
        ],
        () => setFailed(true),
      ),
    [load],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label="Seitenansicht: PwPost · Gepäck- und Postwagen"
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
