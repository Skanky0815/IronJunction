import type { GameState, IndustryId } from '../../shared/types';
import type { Dialect } from '../../shared/voice-lines';
import { CHARACTERS } from '../../shared/characters';
import { portraitOf } from '../radio/portraits';
import { industryGreeting } from './industry-greeting';

type Props = { state: GameState; id: IndustryId; dialect: Dialect };

export function IndustryGreeting({ state, id, dialect }: Props) {
  const greeting = industryGreeting(state, id, dialect);
  if (!greeting) return null;
  const { name, role } = CHARACTERS[greeting.person];
  const portrait = portraitOf(greeting.person);
  return (
    <figure className="industry-greeting" data-testid="industry-greeting">
      {portrait && <img src={portrait} alt={name} />}
      <figcaption>
        <b>
          {name} · {role}
        </b>
        <q>{greeting.text}</q>
      </figcaption>
    </figure>
  );
}
