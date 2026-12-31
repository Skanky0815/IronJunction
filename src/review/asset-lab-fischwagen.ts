import { drawAnchorRows } from './asset-lab-anchor-rows';
import type { Vec3 } from '../rendering/modular/assembly';
import { Container, Graphics, Text } from '../rendering/scene';
import { FISCHWAGEN as G } from '../shared/fischwagen-geometry';
import {
  placedFischwagen,
  type FishMotion,
} from '../rendering/fischwagen-model';
import { point, project, transform } from '../rendering/modular/assembly';
import { g10SideProject } from '../rendering/g10-side-view';
import { gpuScope } from '../rendering/gpu/gpu-routing';
import { setGpuCamera } from '../rendering/gpu/gpu-model';
import { fishMotion } from './asset-lab-fischwagen-preview';
import { omkLayer } from '../rendering/omk-paint';
import { fishLettering } from '../rendering/fischwagen-lettering';
import { fischwagenPalette } from '../rendering/world-view-fischwagen';
import { definition } from './asset-lab-catalogue';
import { comparisonTrack } from './asset-lab-g10-drawing';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset, LabState } from './asset-lab-state';

function appearance(a: LabAsset) {
  const view = definition(a.kind).object?.variant;
  return {
    side: ['side', 'hatches', 'otherHatches'].includes(view ?? ''),
    hatches: view === 'hatches' ? 1 : view === 'otherHatches' ? -1 : 0,
  };
}

const poses = new WeakMap<Container, FishMotion>();
const moving = /:(hatch|cab-door|wheel-spokes):/;

function pose(a: LabAsset, state: LabState) {
  const { side, hatches } = appearance(a);
  const motion = fishMotion(a, state, hatches);
  const openSide = hatches || (a.kind.endsWith(':opposite') ? -1 : 1);
  return { side, motion, openSide };
}

function mount(
  a: LabAsset,
  object: Container,
  side: boolean,
  parts: ReturnType<typeof placedFischwagen>,
  palette: ReturnType<typeof fischwagenPalette>,
) {
  object.addChild(comparisonTrack(a.angle, side, G.length / 2 + 1));
  if (!side)
    object.addChild(
      omkLayer(
        parts.filter((part) => !moving.test(part.id)),
        palette,
        false,
      ),
    );
  fishLettering(object, a.angle, side);
}

function assemble(
  view: LabView,
  a: LabAsset,
  object: Container,
  p: ReturnType<typeof pose>,
) {
  const { side, motion, openSide } = p;
  const parts = placedFischwagen(
    a.angle,
    openSide,
    motion,
    side && motion.hatch > 0,
  );
  const palette = fischwagenPalette({
    ...view.coalMaterials,
    ...view.platformMaterials,
  });
  if (!poses.has(object)) mount(a, object, side, parts, palette);
  object.getChildByLabel('motion')?.destroy({ children: true, context: true });
  const layer = omkLayer(
    side ? parts : parts.filter((part) => moving.test(part.id)),
    palette,
    side,
  );
  layer.label = 'motion';
  object.addChildAt(layer, 1);
  poses.set(object, motion);
}

export function drawLabFischwagen(view: LabView, a: LabAsset, state: LabState) {
  const cached = restoreNature(view, a);
  const object = cached
    ? view.hits.get(a.id)!
    : new Container({ label: 'vehicle:fischwagen' });
  const p = pose(a, state),
    last = poses.get(object);
  if (
    last?.hatch === p.motion.hatch &&
    last.cabDoor === p.motion.cabDoor &&
    last.wheel === p.motion.wheel
  )
    return;
  setGpuCamera({ scale: state.zoom, tx: view.world.x, ty: view.world.y }, 0);
  const draw = () => assemble(view, a, object, p);
  if (p.side) draw();
  else gpuScope(draw);
  if (cached) return;
  object.position.set(a.x, a.y);
  view.cars.addChild(object);
  view.hits.set(a.id, object);
  retainNature(view, a, object);
}

export function drawFischwagenAnchors(
  view: LabView,
  a: LabAsset,
  state: LabState,
) {
  if (state.selected !== a.id) return;
  const { side, openSide, motion } = pose(a, state);
  const anchors: Record<string, Vec3> = {};
  for (const part of placedFischwagen(0, openSide, motion)) {
    for (const [name, at] of Object.entries(part.anchors ?? {})) {
      if (name === 'hinge' && part.id.includes(':hatch:')) continue;
      const key =
        part.id === 'fischwagen'
          ? name
          : name.split(':').at(-1) + ':' + part.id;
      anchors[key] = transform(at, part.position, part.angle);
    }
  }
  drawAnchorRows(view, a, anchors, side);
}

export function drawWagonPoints(
  view: LabView,
  a: LabAsset,
  anchors: Record<string, Vec3>,
  side: boolean,
) {
  const layer = new Container();
  const projection = side ? g10SideProject : project;
  layer.position.set(a.x, a.y);
  for (const [id, at] of Object.entries(anchors)) {
    const p = projection(transform(at, point(), a.angle));
    const text = new Text({
      text: id,
      style: { fontFamily: 'Arial', fontSize: 11, fill: 0xb88938 },
    });
    text.position.set(p.x + 0.08, p.y - 0.22);
    text.scale.set(0.022);
    layer.addChild(
      new Graphics()
        .circle(p.x, p.y, 0.05)
        .stroke({ color: 0xb88938, width: 0.025 }),
      text,
    );
  }
  view.marks.addChild(layer);
}
