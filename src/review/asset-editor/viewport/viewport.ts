import {
  AmbientLight,
  Color,
  DirectionalLight,
  Group,
  Scene,
  WebGLRenderer,
} from 'three';
import type { Mesh } from 'three';
import type { PlacedPart, Vec3 } from '../../../rendering/modular/assembly';
import type { Bounds } from '../editor-geometry';
import {
  cameraSide,
  createCamera,
  fitCamera,
  resizeCamera,
} from './viewport-camera';
import type { ViewName } from './viewport-camera';
import { disposeTree, modelMaterial, partMeshes } from './viewport-meshes';
import {
  anchorMarkers,
  boxHelper,
  COLORS,
  ghostOverlay,
  lineBetween,
  railLines,
  selectionOverlay,
  sideModel,
} from './viewport-overlays';
import type { AnchorMarker } from './viewport-overlays';
import { placeTemplate, templateMesh } from './viewport-template';
import type { TemplateImage } from './viewport-template';
import { clickListener, pickAt } from './viewport-picking';
import { DragController } from './viewport-drag';
import type { DragEvent, DragTargets } from './viewport-drag';
import {
  dragNormal,
  handleGroup,
  handleScreen,
  scaleHandles,
  worldPerPixel,
} from './viewport-handles';
import type { HandleInput } from './viewport-handles';
import type { PickEvent } from './viewport-picking';

export type TemplateInput = {
  image: TemplateImage;
  opacity: number;
  scale: number;
  offset: { x: number; z: number };
  calibrating: boolean;
};
export type ViewportInput = {
  parts: PlacedPart[];
  ghost: PlacedPart[];
  side: PlacedPart[] | null;
  selected: string | null;
  highlight: boolean;
  anchors: AnchorMarker[];
  selectedAnchor: string | null;
  figures: PlacedPart[];
  collisions: Bounds[];
  lines: { from: Vec3; to: Vec3 }[];
  modelOpacity: number;
  template: TemplateInput | null;
  railSpan: [number, number];
  handles: HandleInput | null;
  dragView: ViewName;
  anchorsDraggable: boolean;
  bodyId: string | null;
};
type Layers = Record<
  'model' | 'overlay' | 'anchors' | 'template' | 'handles',
  Group
>;

function createScene() {
  const scene = new Scene();
  scene.background = new Color(0xe8ebdf);
  scene.add(new AmbientLight(0xffffff, 1.6));
  const sun = new DirectionalLight(0xffffff, 1.8);
  sun.position.set(-4, -6, 9);
  scene.add(sun);
  const layers: Layers = {
    model: new Group(),
    overlay: new Group(),
    anchors: new Group(),
    template: new Group(),
    handles: new Group(),
  };
  Object.values(layers).forEach((g) => scene.add(g));
  return { scene, layers };
}

export class EditorViewport {
  private renderer = new WebGLRenderer({ antialias: true });
  private scene = createScene();
  private view = createCamera(this.renderer.domElement);
  private parts: PlacedPart[] | null = null;
  private input: ViewportInput | null = null;
  private template: { url: string; mesh: Mesh } | null = null;
  private frame = 0;
  private cleanup: (() => void)[] = [];

  constructor(
    private host: HTMLElement,
    onPick: (e: PickEvent) => void,
    onDrag: (e: DragEvent) => void,
  ) {
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    host.appendChild(this.renderer.domElement);
    this.view.controls.addEventListener('change', this.request);
    const observer = new ResizeObserver(() => this.resize());
    observer.observe(host);
    const dom = this.renderer.domElement;
    const stop = clickListener(dom, (e) =>
      onPick(pickAt(dom, this.view.camera, e, this.pickLayers())),
    );
    const drag = new DragController(
      dom,
      this.view.camera,
      () => this.dragTargets(),
      onDrag,
    );
    this.cleanup.push(
      () => observer.disconnect(),
      stop,
      () => drag.dispose(),
    );
  }

  private dragTargets(): DragTargets {
    const input = this.input,
      { layers } = this.scene;
    const normal = input ? dragNormal(input.dragView) : null;
    const body = layers.model.children.filter(
      (m) => input?.bodyId && m.userData.partId === input.bodyId,
    );
    const anchors = input?.anchorsDraggable ? [layers.anchors] : [];
    return { handles: [layers.handles], anchors, body, normal };
  }

  private paint() {
    const { camera } = this.view;
    const h = this.host.clientHeight;
    scaleHandles(this.scene.layers.handles, worldPerPixel(camera, h));
    this.renderer.render(this.scene.scene, camera);
    const screen = handleScreen(
      this.scene.layers.handles,
      camera,
      this.host.clientWidth,
      h,
    );
    this.host.dataset.handles = JSON.stringify(screen);
  }

  private request = () => {
    this.frame ||= requestAnimationFrame(() => {
      this.frame = 0;
      this.paint();
    });
  };

  private aspect() {
    return this.host.clientWidth / Math.max(1, this.host.clientHeight);
  }

  private resize() {
    this.renderer.setSize(this.host.clientWidth, this.host.clientHeight);
    resizeCamera(this.view.camera, this.aspect());
    this.request();
  }

  private pickLayers() {
    const { layers } = this.scene;
    return {
      anchors: layers.anchors,
      model: layers.model,
      template: this.template?.mesh ?? null,
      templateMode: !!this.input?.template?.calibrating,
    };
  }

  update(input: ViewportInput) {
    const { layers } = this.scene;
    if (
      this.parts !== input.parts ||
      input.modelOpacity !== opacityOf(layers.model)
    )
      rebuildModel(layers.model, input);
    this.parts = input.parts;
    this.input = input;
    this.refresh();
  }

  private refresh() {
    if (!this.input) return;
    const side = cameraSide(this.view.camera);
    rebuildOverlays(this.scene.layers, this.input, side);
    this.updateTemplate(side);
    this.request();
  }

  private updateTemplate(side: number) {
    const wanted = this.input?.template ?? null;
    const group = this.scene.layers.template;
    if (this.template && this.template.url !== wanted?.image.url) {
      disposeTree(group);
      this.template = null;
    }
    if (!wanted) return;
    if (!this.template) {
      this.template = {
        url: wanted.image.url,
        mesh: templateMesh(wanted.image, wanted.opacity),
      };
      group.add(this.template.mesh);
    }
    (this.template.mesh.material as { opacity: number }).opacity =
      wanted.opacity;
    placeTemplate(this.template.mesh, -side, wanted.scale, wanted.offset);
  }

  setView(view: ViewName, bounds: Bounds) {
    fitCamera(
      this.view.camera,
      this.view.controls,
      bounds,
      view,
      this.aspect(),
    );
    this.refresh();
  }

  dispose() {
    cancelAnimationFrame(this.frame);
    this.cleanup.forEach((stop) => stop());
    this.view.controls.dispose();
    Object.values(this.scene.layers).forEach(disposeTree);
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}

const opacityOf = (model: Group) =>
  (
    (model.children[0] as Mesh | undefined)?.material as
      { opacity?: number } | undefined
  )?.opacity ?? 1;

function rebuildModel(model: Group, input: ViewportInput) {
  disposeTree(model);
  partMeshes(input.parts, modelMaterial(input.modelOpacity)).forEach((m) =>
    model.add(m),
  );
}

function rebuildOverlays(layers: Layers, input: ViewportInput, side: number) {
  [layers.overlay, layers.anchors, layers.handles].forEach(disposeTree);
  layers.handles.add(handleGroup(input.handles));
  const overlay = layers.overlay;
  if (input.highlight)
    overlay.add(selectionOverlay(layers.model, input.selected));
  if (input.ghost.length) overlay.add(ghostOverlay(input.ghost));
  if (input.side) overlay.add(sideModel(input.side, side * 3.6));
  partMeshes(input.figures, modelMaterial()).forEach((m) => overlay.add(m));
  input.collisions.forEach((b) => overlay.add(boxHelper(b, COLORS.collision)));
  input.lines.forEach((l) =>
    overlay.add(lineBetween(l.from, l.to, COLORS.measure)),
  );
  overlay.add(railLines(...input.railSpan));
  layers.anchors.add(anchorMarkers(input.anchors, input.selectedAnchor));
}
