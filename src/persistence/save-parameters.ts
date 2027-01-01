import type { SaveContext } from './save-shape';
import type { DomainEvent } from '../shared/types';
import { SERVICES } from '../simulation/train-services';
import { isCharacter } from '../shared/characters';
import { isVoiceLine } from '../shared/voice-lines';
function validRadio(radio: DomainEvent['radio']) {
  return (
    !radio ||
    (['driver', 'dispatcher', 'industry', 'inspector'].includes(radio.role) &&
      typeof radio.from === 'string' &&
      (radio.speaker === undefined || isCharacter(radio.speaker)) &&
      (radio.line === undefined || isVoiceLine(radio.line)) &&
      (radio.notice === undefined || radio.notice === true) &&
      Array.isArray(radio.targets) &&
      radio.targets.every(
        (t) =>
          ['vehicle', 'signal', 'industry'].includes(t.kind) &&
          typeof t.id === 'string',
      ))
  );
}

function validEvent(e: DomainEvent, nextId: number) {
  return (
    ['info', 'success', 'warning'].includes(e.kind) &&
    Number.isInteger(e.id) &&
    e.id < nextId &&
    validRadio(e.radio)
  );
}

export function validateParameters({ s }: SaveContext) {
  if (
    !['automatic', 'manual'].includes(s.interlockingMode) ||
    ![1, 2, 4, 8].includes(s.speed) ||
    s.time < 0 ||
    !Number.isInteger(s.seed) ||
    !Number.isInteger(s.nextId) ||
    ![
      s.trainNumbers.day,
      ...SERVICES.map((service) => s.trainNumbers[service]),
    ].every((n) => Number.isInteger(n) && n >= 0) ||
    !s.events.length ||
    !Number.isInteger(s.radioClearedAt) ||
    s.radioClearedAt < -1 ||
    s.radioClearedAt >= s.nextId ||
    s.events.some((e) => !validEvent(e, s.nextId))
  )
    throw Error('Ungültige Simulationsparameter.');
}
