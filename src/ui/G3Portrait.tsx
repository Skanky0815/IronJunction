import { g3Finish, g3Signs } from '../rendering/g3-livery';
import type { G3Region } from '../rendering/g3-spec';
import { useEffect, useRef, useState } from 'react';
import { placedG3Parts, g3DisplayOffset } from '../rendering/g3-model';
import { portraitPlates } from '../rendering/loco-plates';
import { G3_NUMBER, G3_PLAQUES } from '../rendering/g3-drawing';
import { mountWagonPortrait } from '../rendering/g10-portrait';
type Props = { model: string; number?: string };
function signs(region: G3Region, number?: string) {
  return portraitPlates(
    g3Signs(G3_PLAQUES, region),
    number ??
      (region === 'mecklenburg'
        ? 'G 3 · 350'
        : region === 'elsass'
          ? 'G 3 · 1212'
          : G3_NUMBER),
    g3DisplayOffset('model'),
  );
}
export function G3Portrait({ model, number }: Props) {
  const region =
    model === 'Mecklenburgische G 3'
      ? 'mecklenburg'
      : model === 'Elsaß-Lothringische G 3'
        ? 'elsass'
        : 'preussen';
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  useEffect(
    () =>
      mountWagonPortrait(
        host.current!,
        g3Finish(placedG3Parts(0, 'model', undefined, region), region),
        signs(region, number),
        () => setFailed(true),
      ),
    [region, number],
  );
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label={`Seitenansicht: ${model} mit Tender`}
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
