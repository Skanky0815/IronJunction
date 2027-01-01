import { symmetricBranch } from '../../simulation/trackwork';
import { leverOf } from '../../shared/coupled-switches';
import {
  switchLabel,
  switchNumber,
  switchPosition,
} from '../../shared/switch-labels';
import { MechanicalLeverGraphic } from '../MechanicalLeverGraphic';
import type {
  Command,
  GameState,
  LeverHover,
  Switch,
} from '../../shared/types';
import { hoverHandlers } from './hover';
import { useChangeSound } from '../sound/useSounds';
import { switchLockReason } from '../../simulation/signalling';

type LeverProps = {
  state: GameState;
  command: (command: Command) => void;
  onHover: (selection: LeverHover) => void;
};

function leverTitle(state: GameState, sw: Switch, reason: string | null) {
  const first = sw.active === sw.branches[0];
  const side = symmetricBranch(state.network, sw);
  const branch = side
    ? side === 'left'
      ? 'linker Ast'
      : 'rechter Ast'
    : first
      ? 'gerader Strang'
      : 'Abzweig';
  const position = switchPosition(state, sw.id, sw.active);
  const action = reason ? `Gesperrt: ${reason}` : 'Umlegen';
  return `${switchLabel(state.network, sw.id)} · ${branch} (${position}) · ${action}`;
}

function PointsLever(props: LeverProps & { sw: Switch }) {
  const { state, command, sw } = props;
  const reversed = switchPosition(state, sw.id, sw.active) === '−',
    reason = switchLockReason(state, sw.id);
  useChangeSound(reversed, 'lever', state.interlockingMode === 'manual');
  return (
    <button
      className={`mechanical-lever ${reversed ? 'reversed' : ''} ${reason ? 'locked' : ''}`}
      disabled={!!reason}
      title={leverTitle(state, sw, reason)}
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
  const levers = switches.filter(
    (sw) => leverOf(props.state.network, sw.id) === sw.id,
  );
  return (
    <section className="points-unit">
      <div className="lever-bank">
        {levers.map((sw) => (
          <PointsLeverSlot key={sw.id} {...props} sw={sw} />
        ))}
      </div>
    </section>
  );
}
