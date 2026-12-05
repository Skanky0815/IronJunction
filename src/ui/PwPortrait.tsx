import { useEffect, useRef, useState } from 'react';
import { placedPwParts } from '../rendering/pw-model';
import { mountWagonPortrait } from '../rendering/g10-portrait';

const labels: [string, number, number][] = [
  ['K.P.E.V.', -0.42, 1.85],
  ['Halle 4095', -0.42, 1.62],
];

export function PwPortrait({
  load = 0,
  mark = 'Pw',
}: {
  load?: number;
  mark?: string;
}) {
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        placedPwParts().filter((p) => load > 0 || !p.id.includes('luggage:')),
        labels,
        () => setFailed(true),
      ),
    [load],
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
