import type { CargoOrder, Commodity, GameState } from '../shared/types';

export const transferExamples = {
  weissblech: ['g', 'Weißblech'],
  schotter: ['omk', 'Schotter'],
  kalkstein: ['omk', 'Kalkstein'],
  kalk: ['kr', 'Gebrannter Kalk'],
  schnitzel: ['omk', 'Rübenschnitzel'],
  ton: ['omk', 'Ton'],
  schienen: ['ssml', 'Schienen'],
  profile: ['sml', 'Stahlprofile'],
  maschinen: ['ssml', 'Maschinen'],
  fahrzeuge: ['ssml', 'Größere Fahrzeuge'],
  rinder: ['g', 'Vieh'],
  vieh: ['v', 'Vieh'],
  pferde: ['pfw', 'Pferde'],
  petroleum: ['kessel', 'Petroleum'],
  mffep: ['mffep', 'Petroleum'],
  mffepcab: ['mffepcab', 'Petroleum'],
  teer: ['kessel', 'Teer'],
} as const satisfies Record<string, readonly [string, Commodity]>;

export const transferStart = 10 * 3600;
const duration = 32;
export function transferPreview(s: GameState): GameState {
  const wagon = s.vehicles['umschlag-probe'];
  if (!wagon || s.consists[0]?.speed !== 0 || s.consists[0].target) return s;
  const sample = Object.values(transferExamples).find(
    ([, cargo]) => wagon.cargo === cargo,
  );
  if (!sample) return s;
  const offset =
    sample[1] === 'Schienen' || sample[1] === 'Stahlprofile' ? 0.5 : 4;
  const elapsed = (s.time - transferStart + offset) % (duration * 2);
  const loading = elapsed < duration;
  const remaining = duration - (elapsed % duration);
  const fraction = loading ? 1 - remaining / duration : remaining / duration;
  return projection(s, wagon, sample[1], loading, remaining, fraction);
}
function projection(
  s: GameState,
  wagon: GameState['vehicles'][string],
  commodity: Commodity,
  loading: boolean,
  remaining: number,
  fraction: number,
) {
  const order: CargoOrder = {
    id: 'umschlag',
    vehicleId: wagon.id,
    transportId: 'probe',
    from: loading ? 'freeRamp' : 'lindenau',
    to: loading ? 'lindenau' : 'freeRamp',
    site: 'townCoal',
    operation: loading ? 'load' : 'unload',
    commodity,
    amount: wagon.load,
    duration,
    remaining,
    phase: 'working',
  };
  const vehicles = {
    ...s.vehicles,
    [wagon.id]: { ...wagon, load: wagon.load * fraction },
  };
  return { ...s, vehicles, orders: [order] };
}
