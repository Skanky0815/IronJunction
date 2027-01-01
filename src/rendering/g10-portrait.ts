import { g10Plate } from './g10-plate';
import type { Railway } from '../shared/railways';
import { markCanvas } from './lettering/ownership/marks';
import { captionRows, markWidth, type WagonPlate } from './goods-wagon-plates';
import type { PlacedPart } from './modular/assembly';
import { placedG10Parts } from './g10-model';
import { assemblyFaces, litColor, portraitDepth } from './modular/mesh';
import { paintedLight } from './modular/painted-finish';
import type { Face } from './modular/mesh';
import { paintPortraitPlate } from './loco-plates';
import type { PortraitPlate } from './loco-plates';

export type PortraitLabel =
  | [string, number, number]
  | PortraitPlate
  | WagonPlate
  | ((ctx: CanvasRenderingContext2D) => void);

const urls = {
  wood: new URL('./assets/coal-materials/timber@0.25x.webp', import.meta.url)
    .href,
  roof: new URL(
    './assets/platform-materials/stone@0.125x.webp',
    import.meta.url,
  ).href,
};
let materials: Promise<HTMLImageElement[]> | undefined;
function portraitMaterials() {
  materials ??= Promise.all(
    Object.values(urls).map(
      (src) =>
        new Promise<HTMLImageElement>((resolve, reject) => {
          const image = new Image();
          image.onload = () => resolve(image);
          image.onerror = reject;
          image.src = src;
        }),
    ),
  );
  return materials;
}
export function mountG10Portrait(
  host: HTMLElement,
  cab: boolean,
  onError: () => void,
  administration?: Railway,
  number?: string,
) {
  return mountWagonPortrait(
    host,
    placedG10Parts(cab ? 'closed' : 'plain'),
    [g10Plate(cab, administration, number)],
    onError,
  );
}
export function mountWagonPortrait(
  host: HTMLElement,
  parts: PlacedPart[],
  labels: PortraitLabel[],
  onError: () => void,
  referenceLength = 0,
) {
  let disposed = false;
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 280;
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.objectFit = 'contain';
  host.appendChild(canvas);
  void portraitMaterials()
    .then((images) => {
      if (!disposed)
        paintPortrait(canvas, parts, labels, images, referenceLength);
    })
    .catch(() => {
      if (!disposed) onError();
    });
  return () => {
    disposed = true;
    canvas.remove();
  };
}
function paintPortrait(
  canvas: HTMLCanvasElement,
  parts: PlacedPart[],
  labels: PortraitLabel[],
  images: HTMLImageElement[],
  referenceLength: number,
) {
  const faces = assemblyFaces(parts)
    .filter((f) => f.normal.y > 1e-7)
    .sort((a, b) => portraitDepth(a) - portraitDepth(b));
  const extent = Math.max(
    ...faces.flatMap((f) => f.points.map((p) => Math.abs(p.x))),
  );
  canvas.width = Math.max(
    640,
    Math.ceil(Math.max(extent * 2, referenceLength) * 55 + 40),
  );
  const ctx = canvas.getContext('2d')!;
  ctx.translate(canvas.width / 2, 255);
  ctx.scale(55, -55);
  for (const face of faces) paintFace(ctx, face, images);
  ctx.scale(1, -1);
  paintLabels(ctx, labels);
}
function paintLabels(ctx: CanvasRenderingContext2D, labels: PortraitLabel[]) {
  ctx.fillStyle = '#ded1af';
  ctx.font = '.15px Arial';
  for (const label of labels)
    if (typeof label === 'function') label(ctx);
    else if (Array.isArray(label)) ctx.fillText(label[0], label[1], -label[2]);
    else if ('mark' in label) paintGoodsPlate(ctx, label);
    else paintPortraitPlate(ctx, label);
}
function paintGoodsPlate(ctx: CanvasRenderingContext2D, plate: WagonPlate) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const { text, size, z, fill } of captionRows(plate)) {
    ctx.fillStyle = '#' + fill.toString(16).padStart(6, '0');
    ctx.font = 'bold ' + size + 'px Arial';
    ctx.fillText(text, plate.x, -z);
  }
  ctx.restore();
  if (!plate.mark) return;
  const w = markWidth(plate);
  ctx.drawImage(
    markCanvas(plate.mark, plate.emblemTint),
    plate.x - w / 2,
    -plate.z - plate.height / 2,
    w,
    plate.height,
  );
}

function paintFace(
  ctx: CanvasRenderingContext2D,
  face: Face,
  images: HTMLImageElement[],
) {
  ctx.beginPath();
  face.points.forEach((p, i) => {
    if (i === 0) ctx.moveTo(p.x, p.z);
    else ctx.lineTo(p.x, p.z);
  });
  ctx.closePath();
  ctx.fillStyle = `#${litColor(face.color, paintedLight(face)).toString(16).padStart(6, '0')}`;
  ctx.globalAlpha = face.alpha ?? 1;
  ctx.fill();
  paintPattern(ctx, face, images);
  ctx.globalAlpha = 1;
}
const PATTERN_MATERIALS = [
  'wagonWhite',
  'wagonWood',
  'wagonCabWood',
  'wagonGreenWood',
  'wagonRoof',
  'coachPaint',
  'coachRoof',
  'pw3Roof',
];
function paintPattern(
  ctx: CanvasRenderingContext2D,
  face: Face,
  images: HTMLImageElement[],
) {
  if (!PATTERN_MATERIALS.includes(face.material ?? '')) return;
  const image =
      images[
        ['wagonRoof', 'coachRoof', 'pw3Roof'].includes(face.material ?? '')
          ? 1
          : 0
      ],
    pattern = ctx.createPattern(image, 'repeat')!;
  const matrix = new DOMMatrix().scale(2 / image.width, 2 / image.height);
  if (
    face.material === 'wagonCabWood' ||
    face.material === 'wagonGreenWood' ||
    face.material === 'wagonWhite'
  )
    matrix.rotateSelf(90);
  pattern.setTransform(matrix);
  ctx.globalAlpha = face.material === 'wagonWhite' ? 0.18 : 0.35;
  ctx.save();
  if (face.material === 'wagonGreenWood')
    ctx.globalCompositeOperation = 'luminosity';
  ctx.fillStyle = pattern;
  ctx.fill();
  ctx.restore();
  ctx.globalAlpha = 1;
}
