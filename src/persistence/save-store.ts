import type { GameState } from '../shared/types';
import type { CameraPose } from '../shared/camera-pose';
import { validCameraPose } from '../shared/camera-pose';
import { validateSave } from './save';

export type SavedGame = { state: GameState; camera: CameraPose | null };
const SLOT = 'slot-1';

function db(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('rail-freight', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('saves');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function withStore<T>(
  mode: IDBTransactionMode,
  run: (
    store: IDBObjectStore,
    done: (value: T) => void,
    fail: (e: unknown) => void,
  ) => void,
): Promise<T> {
  const database = await db();
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = database.transaction('saves', mode);
      run(transaction.objectStore('saves'), resolve, reject);
      transaction.onerror = () => reject(transaction.error);
    });
  } finally {
    database.close();
  }
}

export function storedState(state: GameState) {
  const stored: Partial<GameState> = { ...state };
  delete stored.switchDefaults;
  return stored;
}

export function saveGame(state: GameState, camera: CameraPose | null = null) {
  const stored = storedState(state);
  const record = camera ? { ...stored, camera } : stored;
  return withStore<void>('readwrite', (store, done) => {
    store.put(record, SLOT).onsuccess = () => done();
  });
}

function readRecord(): Promise<unknown> {
  return withStore('readonly', (store, done, fail) => {
    const request = store.get(SLOT);
    request.onsuccess = () => done(request.result);
    request.onerror = () => fail(request.error);
  });
}

export async function hasSavedGame() {
  if (typeof indexedDB === 'undefined') return false;
  try {
    return !!(await readRecord());
  } catch {
    return false;
  }
}

export async function loadGame(): Promise<SavedGame> {
  const record = await readRecord();
  if (!record || typeof record !== 'object')
    throw Error('Noch kein Spielstand vorhanden.');
  const { camera, ...state } = record as Record<string, unknown>;
  return { state: validateSave(state), camera: validCameraPose(camera) };
}
