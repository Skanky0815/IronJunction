import { CommodityIcon } from '../common/CommodityIcon';
import { coalBunkers, coalSources } from '../../simulation/coal-bunkers';
import type { Command, GameState, IndustryId } from '../../shared/types';
import { inboundTo, stock } from '../../simulation/economy-state';
import { storeConfig } from '../../simulation/industries';
import { COAL_PRICE } from '../../simulation/prices';
import { mark, tonnes } from './format';

type Props = { state: GameState; command: (c: Command) => void };

function CoalStock({ state, id }: { state: GameState; id: IndustryId }) {
  return (
    <p>
      <CommodityIcon id="Kohle" />
      Kohlebansen im Bw: <b>{tonnes(stock(state, id, 'Kohle'))}</b> von{' '}
      {storeConfig(id, 'Kohle', state)!.capacity} t · eingeplant{' '}
      {tonnes(inboundTo(state, id, 'Kohle'))}
    </p>
  );
}

export function CoalSupply({ state }: Props) {
  return (
    <div className="coal-supply">
      {coalBunkers(state).map(({ id, name }) => (
        <section key={id} aria-label={name}>
          <h3>{name}</h3>
          <CoalStock state={state} id={id} />
          <Sources state={state} id={id} />
        </section>
      ))}{' '}
    </div>
  );
}
function Sources({ state, id }: { state: GameState; id: IndustryId }) {
  return (
    <>
      {coalSources(state, id).map((source) =>
        source.external ? (
          <section key={source.id} aria-label="Eigenbeschaffung">
            <h3>
              Eigenbeschaffung ab Zeche {source.name} ·{' '}
              {mark(COAL_PRICE.pit, 0)} je t
            </h3>
            <p className="subtle">
              Bezahlt wird beim Beladen in {source.name}. Mit deiner Übergabe
              kannst du dort leere Wagen beladen lassen. Erst beim Entladen im
              Bw kommt die Kohle in den Bansen.
            </p>
          </section>
        ) : (
          <section key={source.id}>
            <h3>{source.name}</h3>
            <p className="subtle">
              Lade hier Kohle in offene Wagen und bring sie zum Bansen. Der
              Vorrat steigt beim Entladen.
            </p>
          </section>
        ),
      )}
    </>
  );
}
