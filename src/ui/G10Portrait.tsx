import type { Railway } from '../shared/railways';
import { useEffect, useRef, useState } from 'react';
import { mountG10Portrait } from '../rendering/g10-portrait';

type G10PortraitProps = {
  administration?: Railway;
  number?: string;
  cab: boolean;
};

export function G10Portrait({ administration, number, cab }: G10PortraitProps) {
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountG10Portrait(
        host.current!,
        cab,
        () => setFailed(true),
        administration,
        number,
      ),
    [administration, cab, number],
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
