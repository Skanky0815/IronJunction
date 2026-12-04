import { useEffect, useRef, useState } from 'react';
import { mountG10Portrait } from '../rendering/g10-portrait';

export function G10Portrait({ cab }: { cab: boolean }) {
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  useEffect(
    () => mountG10Portrait(host.current!, cab, () => setFailed(true)),
    [cab],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label={`G10 Seitenansicht ${cab ? 'mit' : 'ohne'} Bremserhaus`}
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
