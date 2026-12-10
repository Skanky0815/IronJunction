import type { Command, GameState } from '../../shared/types';
import { inboundTo, stock } from '../../simulation/economy-state';
import { COAL_STORE_CAPACITY } from '../../simulation/industries';
import { COAL_PRICE } from '../../simulation/prices';
import { mark, tonnes } from './format';

type Props = { state: GameState; command: (c: Command) => void };

function CoalStock({ state }: { state: GameState }) {
  return (
    <p>
      Kohlebansen im Bw: <b>{tonnes(stock(state, 'bw', 'Kohle'))}</b> von{' '}
      {COAL_STORE_CAPACITY} t · mit Wagen unterwegs{' '}
      {tonnes(inboundTo(state, 'bw', 'Kohle'))}
    </p>
  );
}

export function CoalSupply({ state }: Props) {
  return (
    <div className="coal-supply">
      <CoalStock state={state} />
      <section aria-label="Eigenbeschaffung">
        <h3>
          Eigenbeschaffung ab Zeche Lindenau · {mark(COAL_PRICE.pit, 0)} je t
        </h3>
        <p className="subtle">
          Fehlt Kohle im Bw, entsteht ein Transportauftrag. Bezahlt wird beim
          Beladen der Wagen in Lindenau. Steht deine eigene Übergabe dort,
          kannst du Kohle auch direkt in leere Wagen laden lassen. Die Wagen
          bringst du selbst zur Bekohlung; erst beim Entladen kommt die Kohle in
          den Bansen.
        </p>
      </section>
    </div>
  );
}
