import { CARGO_DOOR_SECONDS } from '../simulation/cargo-doors';
import { definition } from './asset-lab-catalogue';
import { objectPreview, type PreviewSpec } from './asset-lab-preview-model';
import type { LabAsset, LabState } from './asset-lab-state';
import type { FlatWagonMotion } from '../rendering/flat-wagon-motion';
export function flatWagonPreviewSpec(kind: string): PreviewSpec {
  const variant = definition(kind).object!.variant;
  const { sideDoors, cab } = doorTypes(variant);
  return {
    kind: 'vehicle',
    title:
      previewTitle(variant) +
      ' · Radlauf' +
      (sideDoors ? ' und Ladetüren' : cab ? ' und Bremserhaustür' : ''),
    duration: 8,
    states: [
      ...coverStates(variant),
      { value: 'rolling', label: 'Räder vorwärts' },
      { value: 'reverseRolling', label: 'Räder rückwärts' },
      ...(cab || sideDoors ? doorActions(variant.startsWith('eloqr')) : []),
    ],
  };
}
function coverStates(variant: string): PreviewSpec['states'] {
  const actions: PreviewSpec['states'] = [
    { value: 'coverOpen', label: 'Plane raffen' },
    { value: 'coverClosed', label: 'Plane zuziehen' },
  ];
  if (variant.endsWith(':gathered')) return [...actions].reverse();
  return variant.endsWith(':covered') ? actions : [];
}
export function flatWagonPreviewMotion(
  a: LabAsset,
  state: LabState,
): FlatWagonMotion {
  const p = objectPreview(state, a),
    elapsed = p.elapsed ?? 0;
  const t = Math.min(
      1,
      elapsed / (a.kind.startsWith('flat:bay309') ? CARGO_DOOR_SECONDS : 2),
    ),
    ease = t * t * (3 - 2 * t);
  return {
    cover: previewCover(a.kind, p.value, ease),
    wheel: ['rolling', 'reverseRolling'].includes(p.value)
      ? elapsed * (p.value === 'rolling' ? -1.3 : 1.3)
      : 0,
    door:
      p.value === 'doorOpen' ? ease : p.value === 'doorClosed' ? 1 - ease : 0,
  };
}

function previewTitle(variant: string) {
  if (variant.startsWith('eloqr')) return 'E.L. · Oqr 129';
  if (variant.startsWith('mffeg')) return 'Mecklenburg · G II d 8';
  if (variant.startsWith('mffen')) return 'Mecklenburg · Wärmeschutzwagen';
  if (variant.startsWith('elgm')) return 'E.L. · Gm II b 3';
  if (variant.startsWith('sax416')) return 'Sachsen · O3 Nr. 416';
  if (variant.startsWith('sax322')) return 'Sachsen · G2 Nr. 322';
  if (variant.startsWith('sax316gm')) return 'Sachsen · Gm';
  if (variant.startsWith('sax316')) return 'Sachsen · G3 Nr. 316';
  if (variant.startsWith('sax349')) return 'Sachsen · Gedeckter Wagen Nr. 349';
  if (variant.startsWith('sax484')) return 'Sachsen · Kokswagen Nr. 484';
  if (variant.startsWith('sax447')) return 'Sachsen · O2 · Nr. 447';
  if (variant.startsWith('seg')) return 'Baden · Kaiserstuhlbahn';
  if (variant.startsWith('bay351')) return 'Bayern · Rm Bay 01 · Blatt 351';
  if (variant.startsWith('bay349')) return 'Bayern · R Bay 90 · Blatt 349';
  if (variant.startsWith('bay356')) return 'Bayern · Blatt 356';
  if (variant.startsWith('bay358')) return 'Bayern · Blatt 358 I';
  if (variant.startsWith('bay309')) return 'Bayern · Blatt 309';
  if (variant.startsWith('bay258')) return 'Bayern · Gl Blatt 258';
  if (variant.startsWith('bay301')) return 'Bayern · VO Blatt 301';
  if (variant.startsWith('bay313')) return 'Bayern · Blatt 313 I';
  if (variant.startsWith('bay310')) return 'Bayern · Blatt 310';
  return variant.startsWith('sax15') ? 'Sachsen · 15 t' : 'Sml';
}

function previewCover(kind: string, value: string, ease: number) {
  if (!kind.endsWith(':covered') && !kind.endsWith(':gathered'))
    return undefined;
  if (value === 'coverClosed') return ease;
  if (value === 'coverOpen') return 1 - ease;
  if (kind.endsWith(':gathered')) return 0;
  return value === 'doorOpen' ? 1 - ease : value === 'doorClosed' ? ease : 1;
}

function doorTypes(variant: string) {
  const sideDoors =
    /^(mffe|bay258|bay301|eloqr|seg|sax316|sax322|sax416|sax349|sax447|sax484|bay31|bay309)/.test(
      variant,
    );
  const saxon = variant.startsWith('sax15');
  const cab =
    variant.startsWith('bay351') ||
    variant.startsWith('bay356') ||
    saxon ||
    variant.startsWith('iid5-cab:');
  return { sideDoors, cab };
}

function doorActions(boards: boolean): PreviewSpec['states'] {
  return [
    {
      value: 'doorOpen',
      label: boards ? 'Bordwände abnehmen' : 'Seitentüren öffnen',
    },
    {
      value: 'doorClosed',
      label: boards ? 'Bordwände einsetzen' : 'Seitentüren schließen',
    },
  ];
}
