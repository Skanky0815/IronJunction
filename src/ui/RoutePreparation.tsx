import './route/route-block-apparatus.css';
import './route/route-three-position.css';
import { RoutePairSwitch } from './route/RoutePairSwitch';
import { pairRoutes } from './route/route-pairs';
import type { Command, GameState, Interlocking } from '../shared/types';
import type { RouteOption } from '../simulation/detected-routes';
import { detectedRoutes, routeCatalog } from '../simulation/detected-routes';

type Props = {
  onHover: (route: RouteOption | null) => void;
  onNotice: (message: string) => void;
  state: GameState;
  box: Interlocking;
  command: (command: Command) => void;
};

export function RoutePreparation(props: Props) {
  const { state, box } = props;
  const pairs = pairRoutes(state.network, routeCatalog(state.network, box.id));
  const detected = detectedRoutes(state, box.id);
  return (
    <section className="route-preparation" aria-label="Fahrstraße sperren">
      <div className="route-switches">
        {pairs.map((pair) => (
          <RoutePairSwitch
            key={pair.forward.id}
            {...props}
            pair={pair}
            detected={detected}
          />
        ))}
      </div>
      {!pairs.length && (
        <p className="subtle">Keine Fahrstraße für dieses Stellwerk.</p>
      )}
    </section>
  );
}
