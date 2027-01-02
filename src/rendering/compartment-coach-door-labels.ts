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

type DoorStyle = { height: number; z: number; fill: number };
export type DoorLabel = [
  id: string,
  text: string,
  plate?: GoodsPlate,
  centered?: boolean,
  style?: DoorStyle,
];
function classText(text: string, centered = false, style?: DoorStyle) {
  return {
    ...COACH_TEXT,
    fill: style?.fill ?? COACH_TEXT.fill,
    text,
    anchor: centered ? ([0.5, 0.5] as [number, number]) : COACH_TEXT.anchor,
  };
}
const lists = new WeakMap<Container, DoorLabel[]>();

const sideOf = (id: string) => Number(id.split(':')[2]);

export function doorLabelLayer(labels: DoorLabel[]) {
  const layer = new Container();
  lists.set(layer, labels);
  return layer;
}

function doorSpec(
  parts: PlacedPart[],
  id: string,
  style?: DoorStyle,
): DecalSpec {
  const door = parts.find((p) => p.id === id)!;
  const anchor = transform(door.anchors!.class, door.position, door.angle);
  const size = (style?.height ?? 0.16) / 32;
  return {
    anchor: style ? { ...anchor, z: style.z } : anchor,
    along: door.angle + (sideOf(id) < 0 ? Math.PI : 0),
    kx: size,
    kz: size,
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
  return labels.map(([id, text, plate, centered, style]) => {
    const label = layer.addChild(flatText(classText(text, centered, style)));
    label.label = id;
    const sign =
      plate && typeof document !== 'undefined'
        ? layer.addChild(flatEmblem(plate.mark))
        : undefined;
    return { label, plate, sign, style };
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
    for (const [id, text, plate, centered, style] of labels) {
      const spec = doorSpec(parts, id, style);
      lettering.add(classText(text, centered, style), spec);
      if (plate) addEmblem(lettering, plate.mark, shieldSpec(spec, plate));
    }
    return relayLettering(layer, lettering);
  }
  const entries = flat.get(layer) ?? makeFlatLabels(layer, labels);
  flat.set(layer, entries);
  for (const { label, plate, sign, style } of entries) {
    const spec = doorSpec(parts, label.label, style);
    label.visible =
      sideOf(label.label) === nearSide && Math.cos(spec.along) > 0.12;
    label.setFromMatrix(flatMatrix(spec, sideView));
    if (sign && plate) {
      sign.visible = label.visible;
      placeEmblem(sign, shieldSpec(spec, plate), sideView);
    }
  }
}
