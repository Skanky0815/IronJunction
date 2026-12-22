import { useMemo } from 'react';
import type { Vec3 } from '../../rendering/modular/assembly';
import { placedPersonnel } from '../../rendering/personnel-model';
import type { EditorAsset } from './editor-assets';
import type { EditorState } from './editor-state';
import { partBounds, unionBounds, vertexCount } from './editor-geometry';
import { movedParts, newCollisions } from './editor-collisions';
import { changeCount, diffChanges } from './editor-diff';
import { targetOf, targetValues } from './editor-edit';
import { buildParts, overridable } from './editor-build';

function useModel(asset: EditorAsset, state: EditorState) {
  const { variant, draft, original, animation } = state;
  const parts = useMemo(
    () => buildParts(asset, variant, draft, animation),
    [asset, variant, draft, animation],
  );
  const reference = useMemo(
    () => buildParts(asset, variant, original, {}),
    [asset, variant, original],
  );
  const rest = useMemo(
    () => buildParts(asset, variant, draft, {}),
    [asset, variant, draft],
  );
  const bounds = useMemo(() => partBounds(parts), [parts]);
  const referenceBounds = useMemo(() => partBounds(reference), [reference]);
  return { parts, reference, rest, bounds, referenceBounds };
}

function useChecks(asset: EditorAsset, model: ReturnType<typeof useModel>) {
  return useMemo(() => {
    const moved = movedParts(model.parts, model.reference);
    const added = model.parts.filter((p) =>
      p.id.startsWith(`${asset.partPrefix}added:`),
    );
    return {
      moved,
      edited: movedParts(model.rest, model.reference),
      collisions: newCollisions(model.bounds, model.referenceBounds, moved),
      vertices: vertexCount(model.parts),
      addedVertices: vertexCount(added),
      box: unionBounds(model.bounds.values()),
    };
  }, [asset, model]);
}

const facing = (id: string, at: Vec3) =>
  id.startsWith('shunter:')
    ? at.x < 0
      ? Math.PI
      : 0
    : at.y < 0
      ? -Math.PI / 2
      : Math.PI / 2;

function useAnchors(asset: EditorAsset, state: EditorState) {
  return useMemo(() => {
    const positions = asset.anchors(state.draft, state.animation);
    const figures = Object.entries(state.figures).flatMap(([id, role]) =>
      positions[id]
        ? placedPersonnel(role, positions[id], facing(id, positions[id]))
        : [],
    );
    return { positions, figures };
  }, [asset, state.draft, state.figures, state.animation]);
}

function useOverridable(asset: EditorAsset, state: EditorState) {
  const { variant, original } = state;
  return useMemo(
    () => overridable(asset, variant, original),
    [asset, variant, original],
  );
}

export function useDerived(asset: EditorAsset, state: EditorState) {
  const model = useModel(asset, state);
  const checks = useChecks(asset, model);
  const anchors = useAnchors(asset, state);
  const { original, draft, selected } = state;
  const changes = original && draft ? diffChanges(original, draft) : [];
  const count = original && draft ? changeCount(original, draft) : 0;
  const { placements, ids } = useOverridable(asset, state);
  const target = targetOf(asset, selected, ids);
  const values =
    target && draft ? targetValues(draft, target, placements) : null;
  return {
    ...model,
    ...checks,
    anchors,
    changes,
    count,
    target,
    values,
    placements,
    overridable: ids,
  };
}
export type Derived = ReturnType<typeof useDerived>;
