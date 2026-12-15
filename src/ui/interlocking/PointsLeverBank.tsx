import { switchLabel, switchNumber } from '../../shared/switch-labels';
import { MechanicalLeverGraphic } from '../MechanicalLeverGraphic';
import type { Command, GameState, Selection, Switch } from '../../shared/types';
import { hoverHandlers, inspectionHandlers } from './hover';
import { switchLockReason } from '../../simulation/signalling';

type LeverProps = {
  state: GameState;
  command: (command: Command) => void;
  onHover: (selection: Selection) => void;
  select: (selection: Selection) => void;
};

function PointsLever(props: LeverProps & { sw: Switch }) {
  const { state, command, sw } = props;
  const reversed = sw.active === sw.branches[1],
    reason = switchLockReason(state, sw.id);
  return (
    <button
      className={`mechanical-lever ${reversed ? 'reversed' : ''} ${reason ? 'locked' : ''}`}
      disabled={!!reason}
      title={
        reason
          ? `Gesperrt: ${reason}`
          : `${switchLabel(state.network, sw.id)} umlegen`
      }
      data-guide={`switch-${sw.id}`}
      aria-label={`Hebel ${switchLabel(state.network, sw.id)} umlegen`}
      aria-pressed={reversed}
      onClick={() => command({ type: 'switch', switchId: sw.id })}
    >
      <MechanicalLeverGraphic
        color="#426778"
        reversed={reversed}
        label={switchNumber(state.network, sw.id)}
      />
    </button>
  );
}

function PointsLeverSlot(props: LeverProps & { sw: Switch }) {
  const { onHover, sw } = props;
  return (
    <div
      {...inspectionHandlers(() => props.select({ kind: 'switch', id: sw.id }))}
      {...hoverHandlers(
        () => onHover({ kind: 'switch', id: sw.id }),
        () => onHover(null),
      )}
    >
      <PointsLever {...props} />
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
