import { point, transform } from './modular/assembly';
import { bay339Anchors } from './bay339';
import { BAY339_EXTENSION, BAY339_LENGTH } from '../shared/bay339';
import { hrmzAnchors } from './hrmz-model';
import { placedHrmzPair, hrmzPairPoses } from './hrmz-pair';
import { HRMZ } from './hrmz-spec';
export const hrmzUnitOffset = (cab: boolean, bay = false) =>
  cab ? (bay ? BAY339_EXTENSION : HRMZ.cabExtension) / 2 : 0;
export function hrmzUnitAnchors(cab = false, bay = false) {
  const anchors: Record<string, ReturnType<typeof point>> = {};
  for (const end of [-1, 1]) {
    const reversed = end < 0 && cab,
      local = reversed ? 1 : end;
    const origin = point(
      (end * (bay ? BAY339_LENGTH : HRMZ.length)) / 2 +
        hrmzUnitOffset(cab, bay),
    );
    for (const [name, p] of Object.entries(
      bay ? bay339Anchors(reversed) : hrmzAnchors(reversed),
    )) {
      if (
        !new RegExp(
          `^(coupling|couplingTrigger|shunter|buffer|tail):(?:round:)?${local}(?::|$)`,
        ).test(name)
      )
        continue;
      const id = name.replace(`:${local}`, `:${end}`);
      const side = name.startsWith('buffer:') || /^tail:-?1:/.test(name);
      const key =
        side && reversed
          ? id.replace(/:(-?1)$/, (_, s) => `:${-Number(s)}`)
          : id;
      anchors[key] = transform(p, origin, reversed ? Math.PI : 0);
    }
  }
  anchors['load:pivot'] = point(hrmzUnitOffset(cab, bay), 0, HRMZ.bearing);
  return anchors;
}
export function hrmzUnitParts(cab = false, loaded = false, bay = false) {
  const parts = placedHrmzPair(
    hrmzPairPoses(0, cab, bay ? BAY339_LENGTH : undefined),
    loaded,
    0,
    bay,
  ).map((p) => ({
    ...p,
    position: point(
      p.position.x + hrmzUnitOffset(cab, bay),
      p.position.y,
      p.position.z,
    ),
  }));
  return [
    {
      id: bay ? 'bay339' : 'hrmz',
      origin: point(),
      position: point(),
      angle: 0,
      shapes: [],
      anchors: hrmzUnitAnchors(cab, bay),
    },
    ...parts,
  ];
}
