import { placeAssembly } from '../../rendering/modular/assembly';
import type { PlacedPart, Vec3 } from '../../rendering/modular/assembly';
import type { VariantParams } from '../../rendering/asset-params';
import { pwpostAnchors, pwpostParts } from '../../rendering/pwpost-model';
import { PWPOST_PARAMS } from '../../rendering/pwpost-params';
import type { PersonnelRole } from '../../rendering/personnel-poses';
import type { Vehicle } from '../../shared/types';

export type EditorCategory =
  'loks' | 'wagen' | 'kraene' | 'bauten' | 'gleis' | 'natur';
export type AnimationValues = Record<string, number>;
export type StateControl = {
  id: string;
  label: string;
  options?: { value: number; label: string }[];
  animated?: boolean;
};
export type Budget = { label: string; limit: number };
export type EditorAsset = {
  id: string;
  label: string;
  mark: string;
  category: EditorCategory;
  variants: { id: string; label: string }[];
  budget: Budget | null;
  editable: boolean;
  available: boolean;
  editableParts: string[];
  partPrefix: string;
  vehicle?: (variant: string) => Vehicle;
  params?: (variant: string) => VariantParams;
  parts: (
    variant: string,
    params: VariantParams | null,
    state: AnimationValues,
  ) => PlacedPart[];
  anchors: (
    params: VariantParams | null,
    state?: AnimationValues,
  ) => Record<string, Vec3>;
  states: StateControl[];
  figures: Partial<Record<string, PersonnelRole[]>>;
};
export const CATEGORIES: { id: EditorCategory; label: string }[] = [
  { id: 'loks', label: 'Loks' },
  { id: 'wagen', label: 'Wagen' },
  { id: 'kraene', label: 'Kräne' },
  { id: 'bauten', label: 'Bauten' },
  { id: 'gleis', label: 'Gleis' },
  { id: 'natur', label: 'Natur' },
];
export const WAGON_BUDGET: Budget = { label: 'Wagen', limit: 50_000 };

const pwpostFigures = (): EditorAsset['figures'] => ({
  'shunter:-1': ['shunter', 'driver'],
  'shunter:1': ['shunter', 'driver'],
  'cab:threshold:-1': ['brakeman', 'shunter'],
  'cab:threshold:1': ['brakeman', 'shunter'],
});

export function pwpostEditorAsset(): EditorAsset {
  return {
    id: 'pwpost',
    label: 'PwPost · Gepäck- und Postwagen',
    mark: 'PwPost',
    category: 'wagen',
    variants: [{ id: 'standard', label: 'Standard' }],
    budget: WAGON_BUDGET,
    editable: true,
    available: true,
    editableParts: ['pwpost:cab-underplate'],
    partPrefix: 'pwpost:',
    params: (variant) => PWPOST_PARAMS.variants[variant],
    parts: (_variant, params, s) =>
      placeAssembly(
        {
          id: 'pwpost',
          parts: pwpostParts(s.door ?? 0, s.cab ?? 0, s.side ?? 0, params!),
        },
        {},
      ),
    anchors: (params) => pwpostAnchors(params!),
    states: pwpostStates(),
    figures: pwpostFigures(),
  };
}

function pwpostStates(): StateControl[] {
  return [
    { id: 'door', label: 'Ladetür', animated: true },
    { id: 'cab', label: 'Bremserhaus-Tür', animated: true },
    {
      id: 'side',
      label: 'Türseite',
      options: [
        { value: 0, label: 'Beide' },
        { value: -1, label: 'Links' },
        { value: 1, label: 'Rechts' },
      ],
    },
  ];
}
