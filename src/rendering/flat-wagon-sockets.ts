import { point } from './modular/assembly';
import { box } from './platform-primitives';
import {
  flatFrameEnd,
  flatWagonPart as part,
  type FlatWagonSpec,
} from './flat-wagon-spec';

const atBrakePlatform = (s: FlatWagonSpec, end: number) =>
  s.ostbahn && s.cab && end === 1;

export function flatTailAnchor(s: FlatWagonSpec, end: number, side: number) {
  const beam = flatFrameEnd(s, end);
  if (s.variant.startsWith('mffe') && !atBrakePlatform(s, end))
    return point(beam + end * 0.055, side * 1.2, 1.41);
  return atBrakePlatform(s, end)
    ? point(
        beam +
          (s.variant.startsWith('mffe') ||
          s.variant === 'bay258-cab' ||
          s.variant === 'bay301-cab' ||
          s.variant === 'sax316-cab' ||
          s.variant === 'sax322-cab' ||
          s.variant === 'sax416-cab' ||
          s.variant === 'sax349-cab' ||
          s.variant === 'sax447-cab' ||
          s.variant === 'sax484-cab' ||
          s.variant === 'eloqr-cab' ||
          s.variant === 'seg-cab'
            ? 0.12
            : s.gable
              ? 0.315
              : 0.465),
        side * 1.2,
        1.21,
      )
    : point(beam - end * 0.08, side * 1.2, 1.41);
}

function socket(s: FlatWagonSpec, end: number, side: number) {
  const { x, y, z } = flatTailAnchor(s, end, side);
  const support = atBrakePlatform(s, end)
    ? box(
        flatFrameEnd(s, end) + 0.07,
        y - 0.035,
        z - 0.13,
        x - flatFrameEnd(s, end) - 0.035,
        0.07,
        0.11,
        0x30362f,
      )
    : box(x - 0.035, y - 0.035, z - 0.24, 0.07, 0.07, 0.24, 0x30362f);
  return [
    support,
    box(x - 0.055, y - 0.055, z - 0.02, 0.11, 0.11, 0.02, 0x454c42),
  ];
}

export function flatWagonSockets(s: FlatWagonSpec) {
  return [-1, 1].map((end) =>
    part(
      'tail-sockets:' + end,
      [-1, 1].flatMap((side) => socket(s, end, side)),
    ),
  );
}
