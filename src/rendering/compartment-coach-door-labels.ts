import { Container } from './scene';
import { type GoodsPlate, markWidth } from './goods-wagon-plates';
import { addEmblem, flatEmblem, placeEmblem } from './goods-wagon-lettering';
import { COACH_TEXT } from './compartment-coach-lettering';
import { gpuActive } from './gpu/gpu-routing';
import {
  createLettering,
  flatMatrix,
  flatText,
  relayLettering,
} from './lettering/lettering';
import type { DecalSpec } from './lettering/lettering';
import { transform } from './modular/assembly';
import type { PlacedPart } from './modular/assembly';

export type DoorLabel = [
  id: string,
  text: string,
  plate?: GoodsPlate,
  centered?: boolean,
];
function classText(text: string, centered = false) {
  return {
    ...COACH_TEXT,
    text,
    anchor: centered ? ([0.5, 0.5] as [number, number]) : COACH_TEXT.anchor,
  };
}
const lists = new WeakMap<Container, DoorLabel[]>();
const SIZE = 0.16 / 32;
const sideOf = (id: string) => Number(id.split(':')[2]);

export function doorLabelLayer(labels: DoorLabel[]) {
  const layer = new Container();
  lists.set(layer, labels);
  return layer;
}

function doorSpec(parts: PlacedPart[], id: string): DecalSpec {
  const door = parts.find((p) => p.id === id)!;
  return {
    anchor: transform(door.anchors!.class, door.position, door.angle),
    along: door.angle + (sideOf(id) < 0 ? Math.PI : 0),
    kx: SIZE,
    kz: SIZE,
  };
}

function shieldSpec(spec: DecalSpec, p: GoodsPlate): DecalSpec {
  return {
    ...spec,
    anchor: { ...spec.anchor, z: p.z },
    kx: markWidth(p),
    kz: p.height,
  };
}

function makeFlatLabels(layer: Container, labels: DoorLabel[]) {
  return labels.map(([id, text, plate, centered]) => {
    const label = layer.addChild(flatText(classText(text, centered)));
    label.label = id;
    const sign =
      plate && typeof document !== 'undefined'
        ? layer.addChild(flatEmblem(plate.mark))
        : undefined;
    return { label, plate, sign };
  });
}
const flat = new WeakMap<Container, ReturnType<typeof makeFlatLabels>>();

export function updateDoorLabels(
  layer: Container,
  parts: PlacedPart[],
  sideView: boolean,
  nearSide: number,
) {
  const labels = lists.get(layer) ?? [];
  if (gpuActive() && !sideView) {
    const lettering = createLettering();
    for (const [id, text, plate, centered] of labels) {
      const spec = doorSpec(parts, id);
      lettering.add(classText(text, centered), spec);
      if (plate) addEmblem(lettering, plate.mark, shieldSpec(spec, plate));
    }
    return relayLettering(layer, lettering);
  }
  const entries = flat.get(layer) ?? makeFlatLabels(layer, labels);
  flat.set(layer, entries);
  for (const { label, plate, sign } of entries) {
    const spec = doorSpec(parts, label.label);
    label.visible =
      sideOf(label.label) === nearSide && Math.cos(spec.along) > 0.12;
    label.setFromMatrix(flatMatrix(spec, sideView));
    if (sign && plate) {
      sign.visible = label.visible;
      placeEmblem(sign, shieldSpec(spec, plate), sideView);
    }
  }
}
