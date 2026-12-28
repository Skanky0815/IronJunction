import { baseDraft, nextId } from './draft';
import { DRAFT_VERSION, readDraft } from './draft-format';
import type { Draft } from './model';

const KEY = 'ironjunction.wirtschaftsplaner';

export type Library = { drafts: Draft[]; current: string };
export type LoadedLibrary = Library & { problem?: string };

export function freshLibrary(): Library {
  const draft = baseDraft('entwurf-1', 'Ausgangszustand');
  return { drafts: [draft], current: draft.id };
}

function readLibrary(raw: string): Library {
  const data = JSON.parse(raw);
  if (data?.version !== DRAFT_VERSION || !Array.isArray(data.drafts))
    throw Error('Unbekannte Version der gespeicherten Entwürfe.');
  const drafts: Draft[] = data.drafts.map(readDraft);
  if (!drafts.length) return freshLibrary();
  const current = drafts.find((d) => d.id === data.current) ?? drafts[0];
  return { drafts, current: current.id };
}

function keepUnreadable(storage: Storage) {
  try {
    const raw = storage.getItem(KEY);
    if (raw) storage.setItem(KEY + '.unlesbar', raw);
  } catch {
    return;
  }
}

export function loadLibrary(storage: Storage): LoadedLibrary {
  try {
    const raw = storage.getItem(KEY);
    return raw ? readLibrary(raw) : freshLibrary();
  } catch (error) {
    keepUnreadable(storage);
    return {
      ...freshLibrary(),
      problem: `Gespeicherte Entwürfe nicht lesbar: ${(error as Error).message} Der alte Stand liegt im Browserspeicher unter „${KEY}.unlesbar“.`,
    };
  }
}

export function saveLibrary(storage: Storage, { drafts, current }: Library) {
  try {
    storage.setItem(
      KEY,
      JSON.stringify({ version: DRAFT_VERSION, drafts, current }),
    );
    return true;
  } catch {
    return false;
  }
}

export function addDraft(
  library: Library,
  make: (id: string) => Draft,
): Library {
  const draft = make(nextId('entwurf-', library.drafts));
  return { drafts: [...library.drafts, draft], current: draft.id };
}
