import { validateTable } from './save-district';
import { validateRuns } from '../simulation/district-save';
import { isStationKey } from '../shared/district';
import { restoreCab } from '../simulation/cab';
import { validateQuarry } from './save-quarry';
import type { GameState } from '../shared/types';
import {
  type SaveContext,
  createSaveContext,
  validateNetwork,
  validateParameters,
  validateStructure,
} from './save-shape';
import { validateConsists } from './save-consists';
import { validateConsistStates } from './save-consist-state';
import { validateInterlocking } from './save-routes';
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
import { SAVE_VERSION } from '../shared/save-version';
export { SAVE_VERSION };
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
  const input = value as GameState;
  if (
    !isStationKey(input.levelId) ||
    'district' in input ||
    'neighbours' in input
  )
    throw Error('Unbekanntes Stationslevel.');
  const ctx = createSaveContext(input, input.levelId);
  validateGame(ctx);
  return restoreCab(ctx.s);
}
function validateGame(ctx: SaveContext) {
  const { s, base } = ctx;
  validateStructure(ctx);
  validateTable(s, base);
  validateNetwork(ctx);
  validateParameters(ctx);
  validatePurchases(s);
  validateRuns(s, base);
  validateConsists(ctx);
  validateConsistStates(s);
  validateInterlocking(s);
  validateFreightSchedule(ctx);
  validateOrders(ctx);
  validateQuarry(s);
  validateFreightService(ctx);
  validateEconomy(ctx);
  validatePassenger(s);
  validateThrough(s);
  validateExpressGoods(s);
  validateTimetable(s);
  validateLedger(s);
  validateWorkshop(s);
  validateShunting(s);
  validateTransfers(s);
}
export { hasSavedGame, loadGame, saveGame } from './save-store';
export type { SavedGame } from './save-store';
