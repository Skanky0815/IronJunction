import { validateQuarry } from './save-quarry';
import type { GameState } from '../shared/types';
import {
  createSaveContext,
  validateNetwork,
  validateParameters,
  validateStructure,
} from './save-shape';
import { validateConsists } from './save-consists';
import { validateConsistStates } from './save-consist-state';
import {
  validateLineBlocks,
  validateBlockPosts,
  validateMovingConsists,
  validatePreparedRoutes,
  validateReservations,
} from './save-routes';
import {
  validateFreightSchedule,
  validateFreightService,
} from './save-freight';
import { validateOrders } from './save-orders';
import { validateEconomy } from './save-economy';
import { validatePassenger } from './save-passenger';
import { validateTimetable } from './save-timetable';
import { validateThrough } from './save-through';
import { validateExpressGoods } from './save-express-goods';
import { validateLedger } from './save-ledger';
import { validateShunting } from './save-shunting';
import { validateTransfers } from './save-transfers';
import { validatePurchases, validateWorkshop } from './save-procurement';
export const SAVE_VERSION = 80;
function validateVersion(value: unknown) {
  if (!value || typeof value !== 'object')
    throw Error('Ungültiger Spielstand.');
  const version = (value as { version?: unknown }).version;
  if (version !== SAVE_VERSION)
    throw Error(
      `Spielstand v${String(version ?? '?')} wird nicht unterstützt (aktuell v${SAVE_VERSION}). Bitte ein neues Spiel beginnen.`,
    );
}
export function validateSave(value: unknown): GameState {
  validateVersion(value);
  const ctx = createSaveContext(value);
  const { s } = ctx;
  validateStructure(ctx);
  validateNetwork(ctx);
  validateParameters(ctx);
  validateConsists(ctx);
  validateConsistStates(s);
  validateLineBlocks(s);
  validateBlockPosts(s);
  validatePreparedRoutes(s);
  validateMovingConsists(s, validateReservations(s));
  validateFreightSchedule(ctx);
  validateOrders(s);
  validateQuarry(s);
  validateFreightService(ctx);
  validateEconomy(ctx);
  validatePassenger(s);
  validateThrough(s);
  validateExpressGoods(s);
  validateTimetable(s);
  validateLedger(s);
  validatePurchases(s);
  validateWorkshop(s);
  validateShunting(s);
  validateTransfers(s);
  return structuredClone(s);
}
function db(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('rail-freight', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('saves');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
export async function saveGame(state: GameState) {
  const database = await db();
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction('saves', 'readwrite');
      transaction.objectStore('saves').put(state, 'slot-1');
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    });
  } finally {
    database.close();
  }
}
export async function loadGame(): Promise<GameState> {
  const database = await db();
  try {
    return await new Promise((resolve, reject) => {
      const request = database
        .transaction('saves')
        .objectStore('saves')
        .get('slot-1');
      request.onsuccess = () => {
        try {
          if (!request.result) throw Error('Noch kein Spielstand vorhanden.');
          resolve(validateSave(request.result));
        } catch (e) {
          reject(e);
        }
      };
      request.onerror = () => reject(request.error);
    });
  } finally {
    database.close();
  }
}
