import type { WorldContext } from '../rendering/world-view-types';

export function attachPromotionExport(ctx: WorldContext) {
  document
    .querySelectorAll(
      '.promotion-export, .promotion-download, .promotion-title',
    )
    .forEach((element) => element.remove());
  const button = document.createElement('button');
  button.className = 'promotion-export';
  button.textContent = 'Banner erstellen';
  button.onclick = () => exportPromotion(ctx, button);
  document.body.appendChild(button);
  const title = document.createElement('div');
  title.className = 'promotion-title';
  title.innerHTML =
    '<strong>RAIL &amp; FREIGHT</strong><span>Preußischer Eisenbahnbetrieb · um 1920</span>';
  document.body.appendChild(title);
}
function exportPromotion(world: WorldContext, button: HTMLButtonElement) {
  world.app.render();
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 630;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(world.app.canvas, 0, 0, 1200, 630);
  drawPromotionTitle(ctx);
  const link = document.createElement('a');
  link.href = canvas.toDataURL('image/png');
  link.download = 'rail-and-freight-social.png';
  link.textContent = 'PNG herunterladen';
  link.className = 'promotion-download';
  button.replaceWith(link);
}

function drawPromotionTitle(ctx: CanvasRenderingContext2D) {
  const shade = ctx.createLinearGradient(0, 430, 0, 630);
  shade.addColorStop(0, 'transparent');
  shade.addColorStop(1, '#132b24');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 430, 1200, 200);
  ctx.fillStyle = '#fff4db';
  ctx.font = 'bold 43px Georgia';
  ctx.fillText('RAIL & FREIGHT', 38, 565);
  ctx.font = '21px system-ui';
  ctx.fillText('Preußischer Eisenbahnbetrieb · um 1920', 40, 602);
}
