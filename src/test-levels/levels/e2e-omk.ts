import { seedOmkPreviewCargo } from '../../review/omk-game-cargo';
import { fleetVehicles, siding, SIDING } from '../kit-vehicles-b';
import { falkenriedFleet, levelState, parked } from '../kit';
import type { TestLevel } from '../kit';

const TRAIN = ['lok-01', 'wagen-01', 'wagen-02', 'wagen-03', 'wagen-04'];

function build() {
  const s = levelState(siding(300), fleetVehicles(falkenriedFleet(), TRAIN), [
    parked('c3', TRAIN, SIDING, 195, 'Bereit'),
  ]);
  s.vehicles['wagen-01'].facing = 1;
  s.vehicles['wagen-02'].facing = -1;
  s.vehicles['wagen-03'].facing = 1;
  seedOmkPreviewCargo(s, s.vehicles['wagen-02'], 'Schotter');
  seedOmkPreviewCargo(s, s.vehicles['wagen-03'], 'Kohle');
  return s;
}

export const level: TestLevel = {
  id: 'e2e-omk',
  title: { name: 'Testebene', kind: 'T 3 mit drei Omk' },
  build,
};
