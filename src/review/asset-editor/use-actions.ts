import { point } from '../../rendering/modular/assembly';
import type { BoxField } from '../../rendering/asset-params';
import type { EditorStore } from './use-editor';
import type { Derived } from './use-derived';
import { editField } from './editor-edit';
import type { Axis } from './editor-edit';
import { resetAnchor, resetTarget, withAnchor } from './editor-diff';
import { addPart, removeAdded } from './editor-add';
import type { AddChoice } from './editor-add';
import { boundsCentre } from './editor-geometry';
import { rememberSaved, saveChanges } from './editor-client';

const mm = (metres: number) => metres / 1000;

function fieldSetter({ state, dispatch }: EditorStore, d: Derived) {
  const centre = d.box ? { ...boundsCentre(d.box), x: 0, y: 0 } : point();
  return (field: BoxField, valueMm: number) => {
    if (!d.target || !state.draft) return;
    const change = { field, value: mm(valueMm), edge: state.edge, centre };
    const target = d.target;
    const result = editField(state.draft, target, change, false, d.placements);
    if (!result.needsCopy)
      return dispatch({ type: 'edit', params: result.params });
    dispatch({ type: 'pendingCopy', pending: { target, change } });
  };
}

function partActions(store: EditorStore, d: Derived) {
  const { state, dispatch } = store;
  const setField = fieldSetter(store, d);
  const nudge = (axis: Axis, sign: number, free: boolean) => {
    if (!d.values) return;
    const step = free ? 1 : state.snapMm;
    setField(axis, Math.round(d.values[axis] * 1000) + sign * step);
  };
  const confirmCopy = () => {
    const pending = state.pendingCopy;
    if (!pending || !state.draft) return;
    const result = editField(state.draft, pending.target, pending.change, true);
    dispatch({ type: 'edit', params: result.params });
  };
  return { setField, nudge, confirmCopy };
}

function structureActions({ state, dispatch, asset }: EditorStore, d: Derived) {
  const reset = () => {
    if (d.target && state.draft && state.original)
      dispatch({
        type: 'edit',
        params: resetTarget(state.original, state.draft, d.target),
      });
  };
  const add = (choice: AddChoice) => {
    if (!state.draft) return;
    const { params, id } = addPart(state.draft, choice);
    dispatch({ type: 'edit', params });
    dispatch({ type: 'select', id: `${asset.partPrefix}added:${id}` });
  };
  const remove = () => {
    if (d.target?.kind !== 'added' || !state.draft) return;
    dispatch({ type: 'edit', params: removeAdded(state.draft, d.target.id) });
    dispatch({ type: 'select', id: null });
  };
  return { reset, add, remove };
}

function anchorActions({ state, dispatch }: EditorStore, d: Derived) {
  const setAnchor = (axis: Axis, valueMm: number) => {
    const id = state.anchor;
    const at = id ? d.anchors.positions[id] : null;
    if (!id || !at || !state.draft) return;
    const next = { ...at, [axis]: mm(valueMm) };
    dispatch({ type: 'edit', params: withAnchor(state.draft, id, next) });
  };
  const resetSelectedAnchor = () => {
    if (state.anchor && state.draft && state.original)
      dispatch({
        type: 'edit',
        params: resetAnchor(state.original, state.draft, state.anchor),
      });
  };
  return { setAnchor, resetAnchor: resetSelectedAnchor };
}

function saveAction({ state, dispatch }: EditorStore, d: Derived) {
  return async () => {
    if (!d.changes.length) return;
    dispatch({ type: 'save', save: { status: 'saving' } });
    const result = await saveChanges({
      asset: state.assetId,
      variant: state.variant,
      changes: d.changes,
    });
    if (result.status === 'saved') {
      rememberSaved(result.file);
      return location.reload();
    }
    if (result.status === 'conflict')
      return dispatch({
        type: 'save',
        save: {
          status: 'conflict',
          file: result.file,
          conflicts: result.conflicts,
        },
      });
    dispatch({
      type: 'save',
      save: { status: result.status, message: result.error },
    });
  };
}

export function useActions(store: EditorStore, d: Derived) {
  return {
    ...partActions(store, d),
    ...structureActions(store, d),
    ...anchorActions(store, d),
    save: saveAction(store, d),
    undo: () => store.dispatch({ type: 'undo' }),
    redo: () => store.dispatch({ type: 'redo' }),
  };
}
export type Actions = ReturnType<typeof useActions>;
