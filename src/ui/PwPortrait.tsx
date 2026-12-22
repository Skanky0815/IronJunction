import { bay243Number } from '../shared/bay243';
import { placedBay243, bay243Plates } from '../rendering/bay243';
import { coachPlates } from '../rendering/coach-plates';
import { useEffect, useRef, useState } from 'react';
import { placedPwParts } from '../rendering/pw-model';
import { mountWagonPortrait } from '../rendering/g10-portrait';

const labels: [string, number, number][] = [['Halle 4095', -0.42, 1.62]];

type Props = { number?: string; load?: number; mark?: string };

export function PwPortrait({ number = '', load = 0, mark = 'Pw' }: Props) {
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        mark === 'Pg'
          ? placedBay243()
          : placedPwParts().filter(
              (p) => load > 0 || !p.id.includes('luggage:'),
            ),
        plates(mark, number),
        () => setFailed(true),
      ),
    [load, mark, number],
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

function plates(mark: string, number: string) {
  return mark === 'Pg'
    ? bay243Plates(number || bay243Number(1))
    : mark === 'Pwg'
      ? [coachPlates.pw(mark)]
      : [...labels, coachPlates.pw(mark)];
}
