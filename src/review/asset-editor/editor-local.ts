import { mixedGoods } from '../../shared/bay-mixed';
import { prVan } from '../../shared/pr-local';
import { isLocalKey, type LocalKey } from '../../shared/bay-local-spec';
import { placedLocal } from '../../rendering/bay-local';
import { placedGwl } from '../../rendering/bay-gwl';
import { placedPost } from '../../rendering/bay-post';
import { localDoors } from '../../rendering/bay-local-motion';
import { coachRotatedSpokes } from '../../rendering/compartment-coach-motion';
import { assemblyAnchor, type Vec3 } from '../../rendering/modular/assembly';
import { withPartOverrides } from '../../rendering/part-overrides';
import type {
  AnimationValues,
  EditorAsset,
  StateControl,
} from './editor-assets';

type Key = LocalKey | 'gwl' | 'pwpostl';
function commonControls() {
  const states: StateControl[] = [
    {
      id: 'side',
      label: 'Türseite',
      options: [
        { value: 0, label: 'Rechts' },
        { value: -1, label: 'Links' },
      ],
    },
    { id: 'door', label: 'Bühnengitter und Stirntüren', animated: true },
    { id: 'wheel', label: 'Radlauf', animated: true },
    {
      id: 'inside',
      label: 'Dach',
      options: [
        { value: 0, label: 'Mit Dach' },
        { value: 1, label: 'Ohne Dach' },
      ],
    },
  ];
  return states;
}
function hasCargo(key: Key) {
  return (
    !isLocalKey(key) ||
    key === 'oldPost' ||
    key === 'wueGep' ||
    key === 'elMan' ||
    prVan(key) ||
    mixedGoods(key)
  );
}
function controls(key: Key) {
  const states = commonControls();
  if (hasCargo(key))
    states.push(
      {
        id: 'cargo',
        label:
          key === 'oldPost' || key === 'prPPost86'
            ? 'Ladeflügeltüren'
            : 'Ladeschiebetür',
        animated: true,
      },
      {
        id: 'loaded',
        label: 'Laderaum',
        options: [
          { value: 0, label: 'Leer' },
          { value: 1, label: 'Mit Paketen' },
        ],
      },
    );
  if (key === 'cl06b' || key === 'pwpostl')
    states.push({
      id: 'service',
      label: key === 'cl06b' ? 'Dienstabteil' : 'Postabteil',
      animated: true,
    });
  return states;
}
function model(key: Key, s: AnimationValues) {
  const inside = !!s.inside;
  if (key === 'gwl') return placedGwl(0, inside, !!s.loaded);
  if (key === 'pwpostl') return placedPost(0, inside, !!s.loaded);
  return placedLocal(key, 0, inside, 0, !!s.loaded);
}
function preview(key: Key, s: AnimationValues) {
  const parts = model(key, s);
  const doorSide = s.side || 1,
    wheelAngle = (s.wheel ?? 0) * 2 * Math.PI;
  const doors = localDoors(parts, {
    doorSide,
    door: s.door ?? 0,
    wheelAngle,
    serviceDoor: s.service ?? 0,
    cargo: { doorSide, door: s.cargo ?? 0 },
  });
  const wheels = !wheelAngle
    ? []
    : coachRotatedSpokes(parts, wheelAngle, (p) =>
        p.id.startsWith('local:wheel-spokes:'),
      );
  const moving = new Map([...doors, ...wheels].map((p) => [p.id, p]));
  return parts.map((p) => moving.get(p.id) ?? p);
}
function positions(key: Key) {
  const parts = model(key, {});
  const points: Record<string, Vec3> = {};
  for (const part of parts)
    for (const id of Object.keys(part.anchors ?? {}))
      points[id] = assemblyAnchor(parts, part.id, id)!;
  return points;
}
export function localEditor(asset: EditorAsset, key: string): EditorAsset {
  if (!isLocalKey(key) && key !== 'gwl' && key !== 'pwpostl') return asset;
  const family = isLocalKey(key) ? 'local' : key;
  return {
    ...asset,
    parts: (_variant, _params, s) => preview(key, s),
    anchors: (params) =>
      withPartOverrides(family, params?.overrides ?? {}, () => positions(key)),
    states: controls(key),
    figures: {
      'shunter:-1': ['driver', 'shunter'],
      'shunter:1': ['driver', 'shunter'],
      'brakeman:stand': ['brakeman'],
    },
  };
}
