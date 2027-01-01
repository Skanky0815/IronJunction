import { topfSpec } from '../shared/topf';
import type { GameState, Vehicle } from '../shared/types';
import { bogieTrackPose } from './cc-track-pose';
import type { VehicleEntry } from './vehicle-catalog';
import { MODULAR_ANCHORS } from './vehicle-catalog-anchors';
import { placedTopf, topfAnchors } from './topf-model';
import { containsKessel } from './kessel-layout';

export const topfEntry: VehicleEntry = {
  parts: (v) => placedTopf(topfSpec(v.model)!),
  anchors: MODULAR_ANCHORS,
  tailPoints: (v) => topfAnchors(topfSpec(v.model)!),
  contains: containsKessel,
};
export const topfTrackPose = (s: GameState, v: Vehicle) =>
  bogieTrackPose(s, v, topfSpec(v.model)!.axleBase / 2);
