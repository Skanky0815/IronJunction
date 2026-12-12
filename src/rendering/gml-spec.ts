import { flatWagonSpec } from './flat-wagon-spec';
export { GML_GEOMETRY as GML } from '../shared/gml-geometry';
import { GML_GEOMETRY as GML } from '../shared/gml-geometry';
export const GML_VENT_X = 3.6;
export type GmlMotion = { door: number; cabDoor: number; doorSide?: number };
export const stillGml = (): GmlMotion => ({ door: 0, cabDoor: 0 });
export function gmlSpec(cab: boolean) {
  return {
    ...flatWagonSpec(cab ? 'iid5-cab' : 'iid5'),
    length: cab ? GML.cabLength : GML.plainLength,
    axleBase: GML.axleBase,
    halfWidth: GML.halfWidth,
    halfDeck: GML.body / 2,
    shift: cab ? 0.35 : 0,
  };
}
