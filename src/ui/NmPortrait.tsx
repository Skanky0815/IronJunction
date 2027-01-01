import { bayCovered } from '../shared/bay-covered';
import { placedBayCovered } from '../rendering/bay-covered';
import { ESS } from '../shared/esslingen';
import { esslingenPlates } from '../rendering/esslingen';
import { useEffect, useRef, useState } from 'react';
import { nmPlates } from '../rendering/nm-vehicle';
import { NM, placedNm } from '../rendering/nm-model';
import { mountWagonPortrait } from '../rendering/g10-portrait';

type Props = { number?: string; model?: string };
export function NmPortrait({ number, model = NM.model }: Props) {
  const t = bayCovered(model);
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        t
          ? placedBayCovered(t)
          : placedNm(0, false, false, 0, model === ESS.model),
        model === ESS.model ? esslingenPlates(number) : nmPlates(number, model),
        () => setFailed(true),
      ),
    [number, model, t],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label={'Seitenansicht: ' + model}
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
