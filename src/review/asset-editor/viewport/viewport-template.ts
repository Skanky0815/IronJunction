import {
  DoubleSide,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  TextureLoader,
} from 'three';

export type TemplateImage = { url: string; width: number; height: number };
export const DEFAULT_TEMPLATE_WIDTH = 12;

export function templateMesh(image: TemplateImage, opacity: number) {
  const texture = new TextureLoader().load(image.url);
  texture.colorSpace = SRGBColorSpace;
  const material = new MeshBasicMaterial({
    map: texture,
    transparent: true,
    opacity,
    side: DoubleSide,
    depthWrite: false,
  });
  const ratio = image.height / image.width;
  const mesh = new Mesh(
    new PlaneGeometry(DEFAULT_TEMPLATE_WIDTH, DEFAULT_TEMPLATE_WIDTH * ratio),
    material,
  );
  mesh.rotation.x = Math.PI / 2;
  mesh.renderOrder = -1;
  mesh.userData.template = true;
  return mesh;
}

export function placeTemplate(
  mesh: Mesh,
  side: number,
  scale: number,
  offset: { x: number; z: number },
) {
  mesh.position.set(offset.x, side * 4, offset.z);
  mesh.scale.setScalar(scale);
}
