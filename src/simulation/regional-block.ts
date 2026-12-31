import { localId } from '../linked/vehicle-ids';
import type {
  GameState,
  RouteReservation,
  LineBlockState,
} from '../shared/types';

function freightConflict(s: GameState, lineId: string, consistId?: string) {
  const run = s.linked?.freightRun;
  if (!run?.reserved) return null;
  const matches = s.network.portals.some(
    (p) =>
      p.lineId === lineId &&
      p.link.kind === 'virtual' &&
      p.link.neighbourId === s.linked?.partner,
  );
  if (!matches) return null;
  const train = s.consists.find((c) => c.id === consistId);
  if (train?.vehicleIds.includes(localId(run.wagon, s.levelId!))) return null;
  return 'Strecke für die Holzfahrt belegt.';
}

function linkFor(s: GameState, line: string) {
  const other = s.linked?.valley;
  return other?.lines.includes(line) ? other : s.linked?.regional;
}

export function regionalConflict(
  s: GameState,
  lineId: string,
  direction: 'outbound' | 'inbound',
  consistId?: string,
) {
  const link = linkFor(s, lineId);
  if (!link) return freightConflict(s, lineId, consistId);
  if (!link.lines.includes(lineId)) return null;
  const { train } = link;
  if (train.releasedAt !== undefined) return null;
  if (link.direction !== direction || link.consistId !== consistId)
    return train.reservedAt === undefined
      ? null
      : 'Strecke für ' +
          (s.linked?.forestRun || link === s.linked?.valley ? 'P ' : 'D ') +
          train.number +
          ' vorgemerkt.';
  if (direction === 'outbound') return train.waiting ?? null;
  return train.handedOverAt === undefined ? 'Übergabe steht noch aus.' : null;
}

export function regionalTrackConflict(s: GameState, r: RouteReservation) {
  return (
    reservedTrack(s, r, s.linked?.regional) ??
    reservedTrack(s, r, s.linked?.valley)
  );
}
function reservedTrack(
  s: GameState,
  r: RouteReservation,
  link?: import('../shared/regional-train').RegionalLink,
) {
  if (!link || link.direction !== 'inbound' || link.consistId === r.consistId)
    return null;
  const { train, track } = link;
  if (train.reservedAt === undefined || train.releasedAt !== undefined)
    return null;
  return r.sections.some((section) => section.edgeId === track)
    ? track +
        ' ist für ' +
        (s.linked?.forestRun || link === s.linked?.valley ? 'P ' : 'D ') +
        train.number +
        ' reserviert.'
    : null;
}

export function regionalHandover(
  s: GameState,
  line: LineBlockState,
  id: string,
) {
  const link = linkFor(s, line.id);
  if (
    link?.direction !== 'outbound' ||
    link.consistId !== id ||
    !link.lines.includes(line.id)
  )
    return false;
  line.accepted = line.accepted.filter((c) => c !== id);
  return true;
}
