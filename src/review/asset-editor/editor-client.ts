import { SAVE_PATH } from './editor-save-types';
import type { SaveRequest, SaveResult } from './editor-save-types';

const UNAVAILABLE: SaveResult = {
  status: 'unavailable',
  error: 'Speichern geht nur im lokalen Dev-Server (pnpm dev).',
};
export const devMode = () => import.meta.env.DEV;

export async function serviceReady(): Promise<boolean> {
  if (!devMode()) return false;
  try {
    const response = await fetch(SAVE_PATH, { cache: 'no-store' });
    return response.ok && (await response.json()).status === 'ready';
  } catch {
    return false;
  }
}

export async function saveChanges(request: SaveRequest): Promise<SaveResult> {
  if (!devMode()) return UNAVAILABLE;
  try {
    const response = await fetch(SAVE_PATH, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    });
    const result = (await response.json()) as SaveResult;
    return result?.status ? result : UNAVAILABLE;
  } catch {
    return UNAVAILABLE;
  }
}

const NOTICE = 'iron-junction.asset-editor.saved';
export function rememberSaved(file: string) {
  try {
    sessionStorage.setItem(NOTICE, file);
  } catch {
    return;
  }
}
export function takeSavedNotice(): string | null {
  try {
    const file = sessionStorage.getItem(NOTICE);
    sessionStorage.removeItem(NOTICE);
    return file;
  } catch {
    return null;
  }
}
