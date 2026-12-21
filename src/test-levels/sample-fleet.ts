import { levelData } from '../levels/catalog';
import { initialFleet, passengerFleet } from '../simulation/world-fleet';
export const sampleFleet = () => initialFleet(levelData('falkenried').stock);
export const sampleCoaches = () =>
  passengerFleet(levelData('falkenried').stock, 294691);
