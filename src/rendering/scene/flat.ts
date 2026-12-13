import * as T from 'three';
import { Bounds, Matrix, Rectangle } from './math';
import { Graphics, Text } from './graphics';
import { Sprite, TilingSprite } from './texture';
import { drawCanvas } from './bake';
import type { Frame } from './raw';
import { matrix } from './raw';
import type { Container } from './node';

const vertex = `
in vec3 position;
uniform mat3 view,stage,local;
uniform vec4 box,region;
out vec2 vUv;
void main(){
 vec2 q=vec2(position.x+.5,.5-position.y);
 vUv=region.xy+q*region.zw;
 gl_Position=vec4((view*stage*local*vec3(box.xy+q*box.zw,1.)).xy,0.,1.);
}`;
const fragment = `
in vec2 vUv;
uniform sampler2D image;
uniform vec4 tint;
out vec4 color;
void main(){color=texture(image,vUv)*tint;}`;
function surface(plane: T.PlaneGeometry, f: Frame) {
  const uniforms = {
    view: { value: f.projection },
    stage: { value: f.stage },
    local: { value: new T.Matrix3() },
    box: { value: new T.Vector4() },
    region: { value: new T.Vector4(0, 0, 1, 1) },
    image: { value: null as T.Texture | null },
    tint: { value: new T.Vector4() },
  };
  const material = new T.RawShaderMaterial({
    glslVersion: T.GLSL3,
    vertexShader: 'precision highp float;' + vertex,
    fragmentShader: 'precision highp float;' + fragment,
    uniforms,
    side: T.DoubleSide,
    transparent: true,
    forceSinglePass: true,
    premultipliedAlpha: true,
    depthTest: false,
    depthWrite: false,
  });
  const mesh = new T.Mesh(plane, material);
  mesh.frustumCulled = false;
  return { mesh, uniforms };
}
type Flat = ReturnType<typeof surface>;
function bindSprite(s: Sprite, f: Flat) {
  const { frame: r, source: t } = s.texture;
  const b = s.getLocalBounds();
  f.uniforms.image.value = t.native;
  f.uniforms.box.value.set(b.x, b.y, b.width, b.height);
  const u = f.uniforms.region.value;
  if (s instanceof TilingSprite)
    u.set(
      0,
      0,
      b.width / t.width / s.tileScale.x,
      b.height / t.height / s.tileScale.y,
    );
  else
    u.set(
      r.x / t.width,
      r.y / t.height,
      r.width / t.width,
      r.height / t.height,
    );
}
type View = { width: number; height: number; resolution: number; root: Matrix };
function area(node: Container, view: View) {
  const m = new Matrix().copyFrom(node.groupTransform).prepend(view.root);
  const b = node.getLocalBounds();
  const screen = new Bounds();
  screen.add(b, m);
  if (
    screen.right < 0 ||
    screen.bottom < 0 ||
    screen.left > view.width ||
    screen.top > view.height
  )
    return null;
  const scale =
    Math.max(Math.hypot(m.a, m.b), Math.hypot(m.c, m.d)) * view.resolution;
  const r = Math.max(
    0.001,
    scale,
    node instanceof Text ? node.resolution : 0,
    node.cacheResolution,
  );
  return clipBox(b, m, r, view);
}
function clipBox(b: Rectangle, m: Matrix, r: number, view: View) {
  const visible = new Bounds();
  visible.add(
    new Rectangle(-64, -64, view.width + 128, view.height + 128),
    m.invert(),
  );
  const x = Math.max(b.x, visible.left) - 2 / r,
    y = Math.max(b.y, visible.top) - 2 / r;
  const w = Math.min(b.maxX, visible.right) - x + 2 / r,
    h = Math.min(b.maxY, visible.bottom) - y + 2 / r;
  if (w <= 0 || h <= 0) return null;
  return { r, box: new Rectangle(x, y, w, h) };
}
function covers(a: Rectangle, b: Rectangle, pad: number) {
  return (
    a.x <= b.x + pad &&
    a.y <= b.y + pad &&
    a.maxX >= b.maxX - pad &&
    a.maxY >= b.maxY - pad
  );
}
function drawing(node: Container, f: Flat) {
  let previous: Rectangle | undefined,
    res = 0,
    key: unknown;
  node.once('destroyed', () => f.uniforms.image.value?.dispose());
  return (view: View) => {
    const clip = area(node, view);
    if (!clip) return false;
    const { r, box: b } = clip;
    const version =
      node instanceof Graphics
        ? node.version
        : node instanceof Text
          ? node.text
          : node.revision;
    if (
      previous &&
      version === key &&
      Math.abs(res - r) < 0.00001 &&
      covers(previous, b, 48 / r)
    )
      return true;
    key = version;
    previous = b;
    res = r;
    rasterize(node, f, b, r);
    return true;
  };
}
function rasterize(node: Container, f: Flat, b: Rectangle, r: number) {
  const canvas = drawCanvas({ target: node, frame: b, resolution: r });
  const tex = new T.CanvasTexture(canvas);
  tex.flipY = false;
  tex.premultiplyAlpha = true;
  f.uniforms.image.value?.dispose();
  f.uniforms.image.value = tex;
  f.uniforms.box.value.set(b.x, b.y, canvas.width / r, canvas.height / r);
}
function create(node: Container, plane: T.PlaneGeometry, frame: Frame) {
  const f = surface(plane, frame);
  const update =
    node instanceof Sprite
      ? () => {
          bindSprite(node, f);
          return true;
        }
      : drawing(node, f);
  node.once('destroyed', () => f.mesh.material.dispose());
  return (view: View) => {
    if (!update(view)) return null;
    matrix(node.groupTransform, f.uniforms.local.value);
    const c = node.worldTint,
      a = node.worldAlpha;
    f.uniforms.tint.value.set(
      ((c >> 16) / 255) * a,
      (((c >> 8) & 255) / 255) * a,
      ((c & 255) / 255) * a,
      a,
    );
    return f.mesh;
  };
}
export function flatMeshes(frame: Frame) {
  const plane = new T.PlaneGeometry(),
    cache = new WeakMap<Container, ReturnType<typeof create>>();
  return {
    dispose: () => plane.dispose(),
    get(node: Container, view: View) {
      let fn = cache.get(node);
      if (!fn) {
        fn = create(node, plane, frame);
        cache.set(node, fn);
      }
      return fn(view);
    },
  };
}
