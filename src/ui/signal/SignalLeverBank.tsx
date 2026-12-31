import type { RouteOption } from '../../simulation/detected-routes';
import { doubleSignals } from '../../simulation/signal-hp';
import { interlockingConfiguration } from '../../simulation/interlocking-system';
import { sortSignalLevers } from './signal-lever-order';
import { SignalLever, type SignalLeverProps } from './SignalLever';

export function SignalLeverBank({
  interlockingId,
  catalog,
  ...props
}: SignalLeverProps & { interlockingId: string; catalog: RouteOption[] }) {
  const box = interlockingConfiguration(props.state.network, interlockingId);
  const paired = doubleSignals(props.state.network, catalog);
  const signals = box?.signals.filter((signal) => signal.kind !== 'distant');
  return (
    <div className="signal-lever-bank compact">
      {sortSignalLevers(props.state.network, signals ?? []).map((signal) => (
        <SignalLever
          key={signal.id}
          {...props}
          signal={signal}
          paired={paired.has(signal.id)}
        />
      ))}
    </div>
  );
}
