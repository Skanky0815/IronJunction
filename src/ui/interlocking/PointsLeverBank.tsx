import { MechanicalLeverGraphic } from '../MechanicalLeverGraphic';
import { TurnoutDiagram } from '../TurnoutDiagram';
import type { Command, GameState, Selection, Switch } from '../../shared/types';
import { hoverHandlers } from './hover';
import { switchLockReason } from '../../simulation/signalling';

type LeverProps = {
  state: GameState;
  command: (command: Command) => void;
  onHover: (selection: Selection) => void;
  select: (selection: Selection) => void;
};

function leverStateText(reason: string | null | undefined, reversed: boolean) {
  if (reason) return 'VERRIEGELT';
  return reversed ? 'UMGELEGT' : 'GRUNDSTELLUNG';
}

function PointsLever(props: LeverProps & { sw: Switch }) {
  const { state, command, sw } = props;
  const reversed = sw.active === sw.branches[1],
    reason = switchLockReason(state, sw.id);
  const side = state.network.turnouts.find((t) => t.switchId === sw.id)!.side;
  return (
    <button
      className={`mechanical-lever ${reversed ? 'reversed' : ''} ${reason ? 'locked' : ''}`}
      disabled={!!reason}
      title={reason ? `Gesperrt: ${reason}` : `${sw.id} umlegen`}
      aria-label={`Hebel ${sw.id} umlegen`}
      aria-pressed={reversed}
      onClick={() => command({ type: 'switch', switchId: sw.id })}
    >
      <span className="lever-position">{reversed ? '−' : '+'}</span>
      <MechanicalLeverGraphic color="#426778" reversed={reversed} />
      <b>{sw.id}</b>
      <small>{leverStateText(reason, reversed)}</small>
      <span className="lever-mini">
        <TurnoutDiagram sw={sw} side={side} locked={!!reason} />
      </span>
    </button>
  );
}

function PointsLeverSlot(props: LeverProps & { sw: Switch }) {
  const { onHover, select, sw } = props;
  return (
    <div
      {...hoverHandlers(
        () => onHover({ kind: 'switch', id: sw.id }),
        () => onHover(null),
      )}
    >
      <PointsLever {...props} />
      <button
        className="signal-details"
        onClick={() => select({ kind: 'switch', id: sw.id })}
      >
        Weiche {sw.id}
      </button>
    </div>
  );
}

export function PointsLeverBank({
  switches,
  ...props
}: LeverProps & { switches: Switch[] }) {
  return (
    <section className="points-unit">
      <div className="lever-bank">
        {switches.map((sw) => (
          <PointsLeverSlot key={sw.id} {...props} sw={sw} />
        ))}
      </div>
    </section>
  );
}
