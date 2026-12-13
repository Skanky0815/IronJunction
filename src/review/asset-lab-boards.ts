import { Container, Text, Graphics, Rectangle } from '../rendering/scene';
import type { LabAsset, LabState } from './asset-lab-state';
import type { LabView } from './asset-lab-drawing';
import { definition } from './asset-lab-catalogue';
import { createStaticBoard } from '../rendering/static-board-drawing';
import {
  BOARD_SPECS,
  BOARD_DISPLAY_YAW,
} from '../rendering/static-board-model';
import type { BoardKind } from '../rendering/static-board-model';
import type { MaterialPalette } from '../rendering/coal-materials';
export const boardsSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'boards';
export const boardDefaults = (): LabAsset[] => [
  { id: 'TAFELN', kind: 'board:matrix', x: 0, y: 0, angle: 0 },
];
function label(
  layer: Container,
  text: string,
  x: number,
  y: number,
  size = 0.28,
) {
  const t = new Text({
    text,
    style: { fontFamily: 'Arial, sans-serif', fontSize: 24, fill: 0x293d2d },
  });
  t.scale.set(size / 24);
  t.position.set(x, y);
  layer.addChild(t);
}
export function drawBoardMatrix(layer: Container, materials: MaterialPalette) {
  label(layer, 'Statische Tafeln · Detailansicht 4×', -10.5, -6.8, 0.38);
  const kinds = Object.keys(BOARD_SPECS) as BoardKind[];
  for (const [i, kind] of kinds.entries())
    for (const side of [0, 1]) {
      const x = -7 + i * 7,
        y = side * 7.7 - 0.6,
        angle = side * Math.PI + BOARD_DISPLAY_YAW;
      const board = createStaticBoard(kind, angle, materials);
      board.scale.set(4);
      board.position.set(x, y);
      layer.addChild(board);
      label(
        layer,
        `${String.fromCharCode(65 + i)}0${side + 1} · ${side ? 'Rückseite' : BOARD_SPECS[kind].label}`,
        x - 1.6,
        y + 0.85,
      );
    }
  drawRuler(layer);
}
function drawRuler(layer: Container) {
  const ruler = new Graphics()
    .moveTo(-9.5, 1)
    .lineTo(-7.5, 1)
    .stroke({ color: 0x374b39, width: 0.035 });
  layer.addChild(ruler);
  label(
    layer,
    '0,5 m Modellmaß · gleiche Projektion wie Wasserkran',
    -6.7,
    0.85,
    0.25,
  );
}
export function drawBoardObject(
  layer: Container,
  variant: string,
  angle: number,
  materials: MaterialPalette,
) {
  if (variant === 'matrix') drawBoardMatrix(layer, materials);
  else
    layer.addChild(createStaticBoard(variant as BoardKind, angle, materials));
}
export function attachBoardExport(view: LabView, state: LabState) {
  for (const [id, detail] of [
    ['board-export', false],
    ['board-handbook-export', true],
  ] as const)
    document.querySelector<HTMLButtonElement>(`#${id}`)!.onclick = async () => {
      const asset = state.assets.find((a) => a.id === state.selected),
        kind = asset && definition(asset.kind).object?.variant;
      if (!asset || !kind || !Object.hasOwn(BOARD_SPECS, kind)) return;
      const a = document.createElement('a');
      a.href = await exportBoard(view, kind as BoardKind, asset.angle, detail);
      a.download = `tafel-${kind}-${Number(((asset.angle * 180) / Math.PI).toFixed(3))}deg-${detail ? 'detail-256pxm' : '64pxm'}.webp`;
      a.click();
    };
}
function imageFrame(drawing: Container, scale: number, detail: boolean) {
  const b = (detail ? drawing.children[1] : drawing).getLocalBounds(),
    padding = detail ? 6 : 2;
  const x = Math.floor(b.minX * scale) - padding,
    y = Math.floor(b.minY * scale) - padding;
  return new Rectangle(
    x,
    y,
    Math.ceil(b.maxX * scale) + padding - x,
    Math.ceil((b.maxY + (detail ? 0.12 : 0)) * scale) + padding - y,
  );
}
async function exportBoard(
  view: LabView,
  kind: BoardKind,
  angle: number,
  detail: boolean,
) {
  const board = new Container(),
    drawing = createStaticBoard(kind, angle, view.coalMaterials),
    scale = detail ? 256 : 64;
  drawing.scale.set(scale);
  board.addChild(drawing);
  try {
    return await view.app.renderer.extract.base64({
      target: board,
      frame: imageFrame(drawing, scale, detail),
      resolution: 1,
      format: 'webp',
      quality: 0.86,
      clearColor: [0, 0, 0, 0],
      antialias: true,
    });
  } finally {
    board.destroy({ children: true, context: true });
  }
}
export function publishBoardExport(state: LabState) {
  const a = state.assets.find((a) => a.id === state.selected),
    spec = a && definition(a.kind).object;
  for (const id of ['board-export', 'board-handbook-export'])
    document.querySelector<HTMLButtonElement>(`#${id}`)!.hidden =
      spec?.type !== 'board' || spec.variant === 'matrix';
}
