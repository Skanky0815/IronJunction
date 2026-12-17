import type { Consist, GameState, LineBlockState } from '../shared/types';
import { emit } from './engine-events';
import { dispatcherCall, radio, voiced } from './radio';
import { neighbourOf, trainName } from './neighbours';
import { portalById, portalOfLine } from './portals';
import { portalNeighbour } from './line-run';
import { trainLabel } from './train-numbers';
import { announceDeparture } from './line-announce';
import {
  falkenriedSection,
  opposingTrains,
  sectionOccupants,
  type LineDirection,
} from './virtual-line';

const START_POSITION = 0.01;

function lineName(s: GameState, lineId: string) {
  return `Strecke ${neighbourOf(s.network, lineId).name}`;
}

function labelOf(s: GameState, consistIds: string[]) {
  return consistIds.map((id) => trainName(s, id)).join(', ');
}

function committedDeparture(line: LineBlockState, id?: string) {
  const block = line.block;
  return (
    block &&
    block.kind !== 'incoming' &&
    block.kind !== 'permission' &&
    block.consistId === id
  );
}

export function virtualConflict(
  s: GameState,
  line: LineBlockState,
  direction: LineDirection,
  consistId?: string,
) {
  const opposing = opposingTrains(line, direction).map((t) => t.consistId);
  if (opposing.length)
    return `${lineName(s, line.id)}: Gegenzug ${labelOf(s, opposing)} unterwegs.`;
  if (direction !== 'outbound') return null;
  const ahead = sectionOccupants(s, line, 'outbound', 0, consistId);
  if (ahead.length)
    return `${lineName(s, line.id)}: erster Abschnitt belegt durch ${labelOf(
      s,
      ahead.map((t) => t.consistId),
    )}.`;
  if (committedDeparture(line, consistId)) return null;
  const bound = line.offers.filter(
    (o) => o.granted && o.consistId !== consistId,
  );
  return bound.length
    ? `${lineName(s, line.id)}: Zustimmung für ${labelOf(
        s,
        bound.map((o) => o.consistId),
      )} erteilt.`
    : null;
}

export function inboundStartReason(
  s: GameState,
  line: LineBlockState,
  consistId: string,
) {
  const opposing = opposingTrains(line, 'inbound').map((t) => t.consistId);
  if (opposing.length)
    return `${lineName(s, line.id)}: Gegenzug ${labelOf(s, opposing)} unterwegs.`;
  const ahead = sectionOccupants(s, line, 'inbound', 0, consistId);
  return ahead.length
    ? `${lineName(s, line.id)}: erster Abschnitt belegt durch ${labelOf(
        s,
        ahead.map((t) => t.consistId),
      )}.`
    : null;
}

export function falkenriedOccupants(
  s: GameState,
  line: LineBlockState,
  direction: LineDirection,
) {
  return sectionOccupants(
    s,
    line,
    direction,
    falkenriedSection(s, line.id, direction),
  );
}

function offerTrain(s: GameState, line: LineBlockState, c: Consist) {
  line.offers.push({ consistId: c.id, granted: false });
  const neighbourId = portalNeighbour(portalOfLine(s.network, line.id)) ?? '';
  const neighbour = neighbourOf(s.network, line.id).name;
  const train = trainLabel(c.train) || labelOf(s, [c.id]);
  radio(
    s,
    voiced(dispatcherCall(s, neighbourId, c), 'train-offer', {
      lineId: line.id,
      train,
      neighbour,
    }),
    `Hier ${neighbour}. Kann ich ${train} zu dir schicken?`,
  );
}

export function consentReason(s: GameState, line: LineBlockState, c: Consist) {
  if (s.interlockingMode !== 'manual') return null;
  const offer = line.offers.find((o) => o.consistId === c.id);
  if (!offer) offerTrain(s, line, c);
  if (offer?.granted) return null;
  return `${neighbourOf(s.network, line.id).name} wartet auf deine Zustimmung.`;
}

export function departInbound(
  s: GameState,
  line: LineBlockState,
  c: Consist,
  announce = true,
) {
  line.offers = line.offers.filter((o) => o.consistId !== c.id);
  line.trains.push({
    consistId: c.id,
    direction: 'inbound',
    position: START_POSITION,
    speed: 0,
  });
  if (announce) announceDeparture(s, line, c);
  if (line.direction === 'inbound') return;
  line.direction = 'inbound';
  emit(
    s,
    `${lineName(s, line.id)}: Erlaubnis für Einfahrt aus ${neighbourOf(s.network, line.id).name} erhalten.`,
  );
}

export function lineOfPortal(s: GameState, portalId: string) {
  const lineId = portalById(s.network, portalId).lineId;
  return s.lineBlocks.find((l) => l.id === lineId)!;
}

export function revokeDispatch(s: GameState, consistId: string) {
  const offer = s.lineBlocks
    .flatMap((line) => line.offers)
    .find((o) => o.consistId === consistId);
  if (s.interlockingMode !== 'manual' || !offer?.granted)
    throw Error('Keine offene Zustimmung für diesen Zug.');
  offer.granted = false;
  emit(s, `Zustimmung für ${trainName(s, consistId)} zurückgenommen.`);
}

export function grantDispatch(s: GameState, consistId: string) {
  const line = s.lineBlocks.find((l) =>
    l.offers.some((o) => o.consistId === consistId),
  );
  const offer = line?.offers.find((o) => o.consistId === consistId);
  if (!line || !offer) throw Error('Dieser Zug wird nicht angeboten.');
  if (offer.granted) throw Error('Zustimmung ist bereits erteilt.');
  if (s.interlockingMode !== 'manual')
    throw Error('Die Automatik übernimmt die Zustimmung.');
  offer.granted = true;
  if (line.direction === 'neutral') line.direction = 'inbound';
  const neighbour = neighbourOf(s.network, line.id).name;
  emit(
    s,
    `Zustimmung erteilt: ${labelOf(s, [consistId])} darf in ${neighbour} abfahren, sobald die Strecke frei ist.`,
    'success',
  );
}
