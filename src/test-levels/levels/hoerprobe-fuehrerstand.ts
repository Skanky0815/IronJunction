import {
  t3Profile,
  t11Profile,
  t161Profile,
  type RegisteredCab,
} from '../../shared/cab-profile';
import { controlCab } from '../../simulation/cab';
import { purchasedVehicle } from '../../simulation/procurement';
import { curvedSiding, levelState, parked, type TestLevel } from '../kit';
import type { CabAction } from '../../shared/protocol';
import { SHOVEL_KG } from '../../ui/sound/cab-hearing';

function scene(profile: RegisteredCab, moving: boolean) {
  const id = 'lok-01';
  const engine = purchasedVehicle({
    id,
    model: profile.model,
    serial: 410,
    time: 0,
    visit: null,
    pickup: null,
  });
  const train = parked(profile.id, [id], 'bogen', 65, 'Bereit');
  const state = levelState(curvedSiding(480, 0.35), [engine], [train]);
  const send = (action: CabAction) =>
    controlCab(state, { type: 'cab', locomotiveId: id, action });
  send({ kind: 'take' });
  if (moving) {
    engine.fuel = Math.floor((engine.fuel - 1) / SHOVEL_KG) * SHOVEL_KG + 0.16;
    send({ kind: 'direction', value: 45 });
    send({ kind: 'brake', value: 0 });
    send({ kind: 'route', edgeId: 'bogen', distance: 445 });
    train.cab!.pipeBar = profile.brakes.pipeBar;
    train.cab!.trainBar = 0;
    train.speed = 5.5;
  }
  state.paused = true;
  state.speed = 1;
  return state;
}
export function levels(): TestLevel[] {
  return [t3Profile, t11Profile, t161Profile].flatMap((profile) =>
    [false, true].map((moving) => ({
      id: 'hoerprobe-fuehrerstand-' + profile.id + (moving ? '-fahrt' : ''),
      title: {
        name: 'Hörprobe',
        kind:
          profile.label +
          ' · ' +
          (moving ? 'Fahrt und Heizer' : 'Führerstand im Stand'),
      },
      build: () => scene(profile, moving),
    })),
  );
}
