import { applySave } from './editor-save';
import { editTargets } from './editor-targets';
import type { SaveResult } from './editor-save-types';

type Files = {
  readFile(path: string, encoding: 'utf8'): Promise<string>;
  writeFile(path: string, text: string, encoding: 'utf8'): Promise<void>;
};
const fileOf = (body: unknown) => {
  const asset = (body as { asset?: unknown } | null)?.asset;
  const targets = editTargets();
  return typeof asset === 'string' && Object.hasOwn(targets.assets, asset)
    ? targets.assets[asset].file
    : null;
};

export async function saveToFile(
  body: unknown,
  root: string,
  files: Files,
): Promise<SaveResult> {
  const file = fileOf(body);
  if (!file) return { status: 'invalid', error: 'Unbekanntes Asset' };
  const path = `${root}/${file}`;
  const { result, text } = applySave(
    await files.readFile(path, 'utf8'),
    body,
    editTargets(),
  );
  if (text) await files.writeFile(path, text, 'utf8');
  return result;
}
