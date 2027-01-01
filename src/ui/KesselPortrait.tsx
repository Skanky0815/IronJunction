import { topfSpec } from '../shared/topf';
import { placedTopf, topfPlates } from '../rendering/topf-model';
import { useEffect, useRef, useState } from 'react';
import { kesselPlates } from '../rendering/kessel-plate';
import { KESSEL_MODEL, placedKessel } from '../rendering/kessel-model';
import { mountWagonPortrait } from '../rendering/g10-portrait';

type Props = { cab: boolean; number?: string; model?: string };
export function KesselPortrait({ cab, number, model }: Props) {
  const t = topfSpec(model);
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        t ? placedTopf(t) : placedKessel(cab, 0, number, model),
        t ? topfPlates(t) : kesselPlates(cab, number, model),
        () => setFailed(true),
      ),
    [cab, number, model, t],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label={'Seitenansicht: ' + (model ?? KESSEL_MODEL)}
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
