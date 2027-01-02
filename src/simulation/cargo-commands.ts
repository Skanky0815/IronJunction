import type { GlobalHandlers } from './engine-command-types';
import { releaseWagonAssignment } from './cargo-release';
import { assignTransportWagon } from './wagon-assignment';
import { assignWagonSource } from './wagon-source';
import { finishLoading, holdUnloading } from './cargo-finish';
import { cancelTransport } from './economy';

export function cargoHandlers(): Pick<
  GlobalHandlers,
  | 'assignTransportWagon'
  | 'assignWagonSource'
  | 'releaseWagonAssignment'
  | 'finishLoading'
  | 'holdUnloading'
  | 'cancelTransport'
> {
  return {
    assignTransportWagon: (s, c) =>
      assignTransportWagon(s, c.transportId, c.vehicleId, c.amount),
    assignWagonSource,
    releaseWagonAssignment: (s, c) => releaseWagonAssignment(s, c.orderId),
    finishLoading: (s, c) => finishLoading(s, c.orderId),
    holdUnloading: (s, c) => holdUnloading(s, c.orderId, c.held),
    cancelTransport: (s, c) => cancelTransport(s, c.transportId),
  };
}
