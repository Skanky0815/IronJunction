import type { BoxField, VariantParams } from '../../rendering/asset-params';
import type { Vec3 } from '../../rendering/modular/assembly';
import type { PersonnelRole } from '../../rendering/personnel-poses';
import type { AnimationValues, EditorAsset } from './editor-assets';
import { assetParams } from './editor-family';
import type { EdgeRule, FixedEdge, Target } from './editor-edit';
import type { Conflict } from './editor-save-types';

export type SaveState = {
  status: 'idle' | 'saving' | 'saved' | 'conflict' | 'invalid' | 'unavailable';
  message?: string;
  file?: string;
  conflicts?: Conflict[];
};
export type PendingCopy = {
  target: Target;
  change: { field: BoxField; value: number; edge: EdgeRule; centre: Vec3 };
};
export type EditorState = {
  assetId: string;
  variant: string;
  original: VariantParams | null;
  draft: VariantParams | null;
  past: VariantParams[];
  future: VariantParams[];
  selected: string | null;
  anchor: string | null;
  measureTarget: string | null;
  pendingCopy: PendingCopy | null;
  dragBase: VariantParams | null;
  edge: FixedEdge;
  snapMm: number;
  animation: AnimationValues;
  figures: Record<string, PersonnelRole>;
  save: SaveState;
};
export type EditorAction =
  | {
      type: 'open';
      asset: EditorAsset;
      variant: string;
      selected?: string | null;
    }
  | { type: 'edit'; params: VariantParams }
  | { type: 'undo' }
  | { type: 'redo' }
  | { type: 'select'; id: string | null }
  | { type: 'anchor'; id: string | null }
  | { type: 'measure'; id: string | null }
  | { type: 'edge'; edge: FixedEdge }
  | { type: 'snap'; mm: number }
  | { type: 'animate'; id: string; value: number }
  | { type: 'figure'; anchor: string; role: PersonnelRole | null }
  | { type: 'pendingCopy'; pending: PendingCopy | null }
  | { type: 'save'; save: SaveState }
  | { type: 'drag'; phase: 'start' | 'end' | 'cancel' }
  | { type: 'dragMove'; params: VariantParams };

const HISTORY = 100;
export function openState(
  asset: EditorAsset,
  variant: string,
  selected: string | null = null,
): EditorState {
  const params = assetParams(asset, variant);
  return {
    assetId: asset.id,
    variant,
    original: params,
    draft: params,
    past: [],
    future: [],
    selected,
    anchor: null,
    measureTarget: null,
    pendingCopy: null,
    dragBase: null,
    edge: 'outer',
    snapMm: 5,
    animation: {},
    figures: {},
    save: { status: 'idle' },
  };
}

function edit(state: EditorState, params: VariantParams): EditorState {
  if (!state.draft || JSON.stringify(params) === JSON.stringify(state.draft))
    return state;
  const past = [...state.past, state.draft].slice(-HISTORY);
  return {
    ...state,
    draft: params,
    past,
    future: [],
    pendingCopy: null,
    save: { status: 'idle' },
  };
}

function undo(state: EditorState): EditorState {
  const previous = state.past.at(-1);
  if (!previous || !state.draft) return state;
  const future = [state.draft, ...state.future];
  return { ...state, draft: previous, past: state.past.slice(0, -1), future };
}

function redo(state: EditorState): EditorState {
  const next = state.future[0];
  if (!next || !state.draft) return state;
  const past = [...state.past, state.draft];
  return { ...state, draft: next, past, future: state.future.slice(1) };
}

function drag(state: EditorState, phase: 'start' | 'end' | 'cancel') {
  const base = state.dragBase;
  if (phase === 'start') return { ...state, dragBase: state.draft };
  if (!base) return state;
  if (phase === 'cancel') return { ...state, draft: base, dragBase: null };
  const done = { ...state, draft: base, dragBase: null };
  return state.draft ? edit(done, state.draft) : done;
}

function figure(
  state: EditorState,
  anchor: string,
  role: PersonnelRole | null,
) {
  const figures = { ...state.figures };
  if (role) figures[anchor] = role;
  else delete figures[anchor];
  return { ...state, figures };
}

export function editorReducer(
  state: EditorState,
  action: EditorAction,
): EditorState {
  switch (action.type) {
    case 'open':
      return openState(action.asset, action.variant, action.selected ?? null);
    case 'edit':
      return edit(state, action.params);
    case 'undo':
      return undo(state);
    case 'redo':
      return redo(state);
    case 'figure':
      return figure(state, action.anchor, action.role);
    case 'drag':
      return drag(state, action.phase);
    case 'dragMove':
      return state.dragBase ? { ...state, draft: action.params } : state;
    case 'animate':
      return {
        ...state,
        animation: { ...state.animation, [action.id]: action.value },
      };
    default:
      return simple(state, action);
  }
}

function simple(state: EditorState, action: EditorAction): EditorState {
  if (action.type === 'select')
    return { ...state, selected: action.id, anchor: null, pendingCopy: null };
  if (action.type === 'anchor')
    return { ...state, anchor: action.id, selected: null };
  if (action.type === 'measure') return { ...state, measureTarget: action.id };
  if (action.type === 'edge') return { ...state, edge: action.edge };
  if (action.type === 'snap') return { ...state, snapMm: action.mm };
  if (action.type === 'pendingCopy')
    return { ...state, pendingCopy: action.pending };
  if (action.type === 'save') return { ...state, save: action.save };
  return state;
}
