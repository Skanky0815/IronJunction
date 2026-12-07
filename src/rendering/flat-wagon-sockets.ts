import { box } from './platform-primitives';
import {
  flatFrameEnd,
  flatWagonPart as part,
  type FlatWagonSpec,
} from './flat-wagon-spec';
export function flatWagonSockets(s: FlatWagonSpec) {
  return [-1, 1].map((e) =>
    part(
      'tail-sockets:' + e,
      [-1, 1].flatMap((y) => [
        box(
          flatFrameEnd(s, e) - e * 0.08 - 0.035,
          y * 1.2 - 0.035,
          1.17,
          0.07,
          0.07,
          0.24,
          0x30362f,
        ),
        box(
          flatFrameEnd(s, e) - e * 0.08 - 0.055,
          y * 1.2 - 0.055,
          1.39,
          0.11,
          0.11,
          0.02,
          0x454c42,
        ),
      ]),
    ),
  );
}
