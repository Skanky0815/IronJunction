import { Graphics, Application, Container, Text } from '../rendering/scene';
import { ModelLayer } from '../rendering/model-layer';
import { point, project } from '../rendering/modular/assembly';
import {
  craneParts,
  paintCraneParts,
  paintCraneWater,
} from '../rendering/water-crane-drawing';
import { craneTimeline } from '../rendering/water-crane-state';
import type { CraneFrame } from '../rendering/water-crane-state';
import { createT3 } from '../rendering/t3-drawing';
import { loadCoalMaterials } from '../rendering/coal-materials';
import { loadPlatformMaterials } from '../rendering/platform-materials';
import './water-crane.css';

const target = point(0.45, 3.2, 2.35);
const rest: CraneFrame = {
  phase: 'rest',
  angle: 0,
  engagement: 0,
  target: null,
  water: false,
};
const cards = [
  [
    'A01',
    'Ruhelage',
    'Der Ausleger steht parallel zum Gleis. Keine Schlagschatten.',
  ],
  [
    'A02',
    'Ausschwenken',
    'Drehung um die Säule; Auslauf und Schlauch folgen dem Ausleger.',
  ],
  [
    'A03',
    'Wasser fassen',
    'Der Wasserstrahl erscheint ausschließlich in der Füllphase.',
  ],
  [
    'A04',
    'Rückschwenken',
    'Wasser aus, Ausleger zurück. Der Regler oben steuert diese Ansicht.',
  ],
  [
    'B01',
    'Die Bauteile',
    'Fundament · Säule · Ventil · Ausleger · Laterne · Schlauch. Zur Erklärung auseinandergezogen.',
  ],
  [
    'B02',
    'Maßvergleich mit der T3',
    'Gleicher Metermaßstab wie im Spiel. Der Füllpunkt ist vorläufig.',
  ],
];
type View = {
  app: Application;
  scene: Container;
  metal: ModelLayer;
  water: ModelLayer;
};
function cardElement(index: number) {
  const [code, title, caption] = cards[index];
  const article = document.createElement('article');
  article.innerHTML = `<div class="card-head"><span class="code">${code}</span><h2>${title}</h2></div><div class="viewport" aria-label="${code} ${title}"></div><p class="caption">${caption}</p>`;
  document.querySelector('#cards')!.append(article);
  return article.querySelector('.viewport')!;
}
async function createView(index: number): Promise<View> {
  const host = cardElement(index),
    app = new Application();
  await app.init({
    width: 600,
    height: 320,
    backgroundAlpha: 0,
    antialias: true,
    resolution: Math.min(devicePixelRatio, 2),
    autoDensity: true,
    autoStart: false,
  });
  host.appendChild(app.canvas);
  const scene = new Container(),
    metal = new ModelLayer(),
    water = new ModelLayer();
  scene.position.set(index === 5 ? 300 : 220, index === 5 ? 100 : 190);
  scene.scale.set(index === 5 ? 40 : 64);
  scene.addChild(metal, water);
  app.stage.addChild(scene);
  return { app, scene, metal, water };
}
function render(view: View, frame: CraneFrame, exploded = false) {
  const parts = craneParts(frame);
  if (exploded)
    parts.forEach((p, i) => {
      p.position.x += (i - 2) * 0.6;
      p.position.y += (i - 2) * 0.3;
    });
  paintCraneParts(view.metal, parts);
  paintCraneWater(view.water, parts, frame);
  view.app.render();
}
function scaleBar(view: View) {
  const g = new Graphics()
    .moveTo(30, 286)
    .lineTo(94, 286)
    .stroke({ color: 0x708171, width: 1 });
  g.moveTo(30, 282)
    .lineTo(30, 290)
    .moveTo(94, 282)
    .lineTo(94, 290)
    .stroke({ color: 0x708171, width: 1 });
  const text = new Text({
    text: '1 m',
    style: { fontSize: 11, fill: 0x617264 },
  });
  text.position.set(50, 294);
  view.app.stage.addChild(g, text);
}
async function addLocomotive(view: View) {
  const [coal, platform] = await Promise.all([
    loadCoalMaterials(),
    loadPlatformMaterials(),
  ]);
  const car = createT3({ ...coal, ...platform });
  car.position.set(0, 3.8);
  view.scene.addChildAt(car, 0);
  const rails = new Graphics();
  for (const y of [3.8 - 1.435 / 2, 3.8 + 1.435 / 2])
    rails.moveTo(-6, y).lineTo(6, y).stroke({ color: 0x9b9f8c, width: 0.06 });
  view.scene.addChildAt(rails, 0);
  const p = project(target),
    mark = new Graphics().circle(p.x, p.y, 0.07).fill(0xc5a46d);
  view.scene.addChild(mark);
}
async function start() {
  const views: View[] = [];
  for (let i = 0; i < cards.length; i++) views.push(await createView(i));
  views.slice(0, 5).forEach(scaleBar);
  render(views[0], rest);
  render(views[1], craneTimeline(43.5, 0, target));
  render(views[2], craneTimeline(25, 0, target));
  render(views[4], rest, true);
  await addLocomotive(views[5]);
  render(views[5], craneTimeline(25, 0, target));
  connectControls(views[3]);
  document.documentElement.dataset.reviewReady = 'true';
}
function drawControlled(view: View, slider: HTMLInputElement) {
  const elapsed = Number(slider.value);
  document.querySelector('output')!.textContent =
    `${elapsed.toLocaleString('de-DE', { minimumFractionDigits: 1 })} s`;
  render(view, craneTimeline(45 - elapsed, 0, target));
}

type Playback = { playing: boolean; clock: number; last: number };
function playbackFrame(
  state: Playback,
  slider: HTMLInputElement,
  button: HTMLButtonElement,
  draw: () => void,
) {
  const frame = (now: number) => {
    if (!state.playing) return;
    state.clock = Math.min(
      45,
      state.clock + Math.min(0.1, (now - state.last) / 1000),
    );
    slider.value = String(state.clock);
    draw();
    state.last = now;
    if (state.clock >= 45) {
      state.playing = false;
      button.textContent = 'Abspielen';
    } else requestAnimationFrame(frame);
  };
  return frame;
}
function connectControls(view: View) {
  const slider = document.querySelector<HTMLInputElement>('#time')!;
  const button = document.querySelector<HTMLButtonElement>('#play')!;
  const state: Playback = {
    playing: false,
    clock: Number(slider.value),
    last: 0,
  };
  const draw = () => drawControlled(view, slider);
  const frame = playbackFrame(state, slider, button, draw);
  slider.addEventListener('input', () => {
    state.clock = Number(slider.value);
    draw();
  });
  button.onclick = () => {
    state.playing = !state.playing;
    if (state.clock >= 45) {
      state.clock = 0;
      slider.value = '0';
      draw();
    }
    button.textContent = state.playing ? 'Pausieren' : 'Abspielen';
    if (state.playing) {
      state.last = performance.now();
      requestAnimationFrame(frame);
    }
  };
  draw();
}

start().catch((error: unknown) => {
  document.querySelector('header p')!.textContent =
    `Vorschau konnte nicht geladen werden: ${String(error)}`;
});
