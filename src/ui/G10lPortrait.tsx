import {
  earlyKey,
  earlyTypes,
  g12Region,
  g12Numbers,
  isG12,
} from '../shared/g12-family';
import { regionalModel } from '../rendering/g12-liveries';
import { placedG12Parts } from '../rendering/g12-model';
import {
  earlyParts,
  earlyPlaques,
  regionalSigns,
  G12_PLAQUES,
} from '../rendering/g12-drawing';
import { useEffect, useRef, useState } from 'react';
import { placedG10lParts } from '../rendering/g10l-model';
import { portraitPlates } from '../rendering/loco-plates';
import {
  placedG10El,
  g10ElPlaques,
  G10L_NUMBER,
  G10L_PLAQUES,
} from '../rendering/g10l-drawing';
import { mountWagonPortrait } from '../rendering/g10-portrait';
type Props = { model?: string; number?: string };
function portrait(model: string, number?: string) {
  if (model === 'Elsaß-Lothringische G 10')
    return {
      parts: placedG10El(),
      plates: portraitPlates(g10ElPlaques, number ?? G10L_NUMBER),
    };
  const key = earlyKey(model);
  if (key)
    return {
      parts: earlyParts(key)(),
      plates: portraitPlates(
        earlyPlaques(key),
        number ?? earlyTypes[key].number,
      ),
    };
  return standardPortrait(model, number);
}
function standardPortrait(model: string, number?: string) {
  const region = g12Region(model),
    g12 = isG12(model);
  const local = region ? regionalModel(region) : undefined;
  const signs =
    region && local
      ? regionalSigns(region, local.shift)
      : g12
        ? G12_PLAQUES
        : G10L_PLAQUES;
  return {
    parts: local ? local.placed() : g12 ? placedG12Parts() : placedG10lParts(),
    plates: portraitPlates(
      signs,
      number ?? (g12 ? g12Numbers[region ?? 'preussen'] : G10L_NUMBER),
    ),
  };
}
export function G10lPortrait({ model = 'Preußische G 10', number }: Props) {
  const host = useRef<HTMLDivElement>(null),
    [failed, setFailed] = useState(false);
  useEffect(() => {
    const { parts, plates } = portrait(model, number);
    return mountWagonPortrait(host.current!, parts, plates, () =>
      setFailed(true),
    );
  }, [number, model]);
  return (
    <div
      ref={host}
      className="vehicle-side-image"
      role="img"
      aria-label={'Seitenansicht: ' + model + ' mit Tender'}
    >
      {failed ? 'Seitenansicht konnte nicht geladen werden.' : null}
    </div>
  );
}
