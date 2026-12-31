import { XVIIIH } from '../../shared/xviiih-geometry';
import {
  saxCoachPreview,
  mixedCoachPreview,
  thirdCoachPreview,
} from '../../review/sax-express-preview';
import { curvedSiding, levelState, parked, type TestLevel } from '../kit';
import { locomotiveVehicle } from '../../simulation/locomotive-vehicle';
import { locomotiveClass } from '../../simulation/locomotive-classes';
import { applyCommand } from '../../simulation/engine';
export function pacificLevel(facing: 1 | -1): TestLevel {
  const id = facing === 1 ? 'xviiih' : 'xviiih-rueckwaerts';
  return {
    id,
    title: { name: 'Sächsischer Schnellzug', kind: 'XVIII H · 201' },
    build: () => buildPacific(id, facing),
  };
}
function buildPacific(id: string, facing: 1 | -1) {
  const spec = locomotiveClass(XVIIIH.model)!;
  const engine = locomotiveVehicle(spec, 'xviiih-201', spec.number);
  engine.facing = facing;
  const vehicles = [
    engine,
    saxCoachPreview(),
    mixedCoachPreview(),
    thirdCoachPreview(),
  ];
  const train = parked(
    id,
    vehicles.map((v) => v.id),
    'bogen',
    127,
    'XVIII H mit D-Zug',
  );
  const state = levelState(curvedSiding(90, Math.PI / 4, 180), vehicles, [
    train,
  ]);
  applyCommand(state, {
    type: 'driveTo',
    consistId: id,
    edgeId: 'bogen',
    distance: 201,
  });
  state.paused = true;
  return state;
}
