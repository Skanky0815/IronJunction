import { Container, Sprite, Texture } from 'pixi.js';
import { t3SmokePuffs } from './t3-smoke-model';
import type { T3SmokeState } from './t3-smoke-model';

type Drawing = {
  angle: number;
  side: boolean;
  sprites: Sprite[];
  last: string;
};
const drawings = new WeakMap<Container, Drawing>();
let puffTexture: Texture | undefined;
function smokeTexture() {
  if (puffTexture) return puffTexture;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const context = canvas.getContext('2d')!,
    gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, 'rgba(255,255,255,0.8)');
  gradient.addColorStop(0.35, 'rgba(255,255,255,0.55)');
  gradient.addColorStop(0.7, 'rgba(255,255,255,0.18)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  puffTexture = Texture.from(canvas);
  return puffTexture;
}
export function attachT3Smoke(object: Container, angle: number, side: boolean) {
  const layer = new Container(),
    texture = smokeTexture(),
    sprites = Array.from({ length: 36 }, () => {
      const sprite = new Sprite(texture);
      sprite.anchor.set(0.5);
      sprite.visible = false;
      layer.addChild(sprite);
      return sprite;
    });
  layer.label = 't3:chimney-smoke';
  layer.eventMode = 'none';
  object.addChild(layer);
  drawings.set(object, { angle, side, sprites, last: '' });
}
export function updateT3Smoke(object: Container, state: T3SmokeState) {
  const d = drawings.get(object),
    time = Math.floor(state.time * 24) / 24,
    key = `${time}:${state.speed}:${state.load}`;
  if (!d || d.last === key) return;
  d.last = key;
  const puffs = t3SmokePuffs({ ...state, time }, d.angle, d.side);
  d.sprites.forEach((sprite, i) => {
    const puff = puffs[i];
    sprite.visible = !!puff;
    if (!puff) return;
    sprite.position.set(puff.x, puff.y);
    sprite.tint = puff.color;
    sprite.width = sprite.height = puff.radius * 2;
    sprite.alpha = puff.alpha;
  });
}
