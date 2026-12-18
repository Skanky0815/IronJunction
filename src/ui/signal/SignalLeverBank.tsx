import { interlockingConfiguration } from '../../simulation/interlocking-system';
import { SignalLever, type SignalLeverProps } from './SignalLever';

export function SignalLeverBank({
  interlockingId,
  ...props
}: SignalLeverProps & { interlockingId: string }) {
  const box = interlockingConfiguration(props.state.network, interlockingId);
  return (
    <div className="signal-lever-bank compact">
      {box?.signals
        .filter((signal) => signal.kind !== 'distant')
        .map((signal) => (
          <SignalLever key={signal.id} {...props} signal={signal} />
        ))}
    </div>
  );
}
