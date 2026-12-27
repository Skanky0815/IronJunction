import type { LinkedStation } from '../linked/station';

export type LinkedRecord = {
  code: string;
  station: string;
  token: string;
  version: string;
  savedAt: number;
  game: LinkedStation;
};
export type LinkedMatch = Pick<LinkedRecord, 'code' | 'station' | 'savedAt'>;

const STORE = 'matches';
const keyOf = (code: string, station: string) => `${code}-${station}`;

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('rail-freight-linked', 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function run<T>(
  mode: IDBTransactionMode,
  action: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const database = await open();
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = database.transaction(STORE, mode);
      const request = action(transaction.objectStore(STORE));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
  } finally {
    database.close();
  }
}

export function saveLinked(record: LinkedRecord) {
  return run('readwrite', (store) =>
    store.put(record, keyOf(record.code, record.station)),
  );
}

export async function loadLinked(code: string, station: string | null) {
  if (!station) {
    const prefix = keyOf(code, '');
    const range = IDBKeyRange.bound(prefix, prefix + '\uffff');
    const records = await run<LinkedRecord[]>('readonly', (store) =>
      store.getAll(range, 2),
    );
    if (records.length > 1)
      throw Error('Bitte wähle den Bahnhof unter „Fortsetzen“.');
    return records[0];
  }
  return run<LinkedRecord | undefined>('readonly', (store) =>
    store.get(keyOf(code, station)),
  );
}

export async function linkedMatches(): Promise<LinkedMatch[]> {
  if (typeof indexedDB === 'undefined') return [];
  const all = await run<LinkedRecord[]>('readonly', (store) => store.getAll());
  return all
    .map(({ code, station, savedAt }) => ({ code, station, savedAt }))
    .sort((a, b) => b.savedAt - a.savedAt);
}
