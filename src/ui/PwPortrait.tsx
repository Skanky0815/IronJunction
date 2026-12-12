import { coachPlates } from '../rendering/coach-plates';
import { useEffect, useRef, useState } from 'react';
import { placedPwParts } from '../rendering/pw-model';
import { mountWagonPortrait } from '../rendering/g10-portrait';

const labels: [string, number, number][] = [['Halle 4095', -0.42, 1.62]];

type Props = { load?: number; mark?: string };

export function PwPortrait({ load = 0, mark = 'Pw' }: Props) {
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        placedPwParts().filter((p) => load > 0 || !p.id.includes('luggage:')),
        mark === 'Pwg'
          ? [coachPlates.pw(mark)]
          : [...labels, coachPlates.pw(mark)],
        () => setFailed(true),
      ),
    [load, mark],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label={`Seitenansicht: ${mark} · zweiachsiger Gepäckwagen`}
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
