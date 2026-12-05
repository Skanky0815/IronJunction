import { useEffect, useRef, useState } from 'react';
import { placedSmlParts } from '../rendering/sml-model';
import { mountWagonPortrait } from '../rendering/g10-portrait';
import type { SmlLoad } from '../rendering/sml-spec';

export function SmlPortrait({ cab, load }: { cab: boolean; load: SmlLoad }) {
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(host.current!, placedSmlParts(cab, load), [], () =>
        setFailed(true),
      ),
    [cab, load],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label="Seitenansicht: Sml · Rungenwagen"
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
