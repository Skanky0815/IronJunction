import type { WorldContext } from '../rendering/world-view-types';
import type { Camera } from '../rendering/world-view-camera';
import { turnView, commitRotation } from '../rendering/world-view-rotation';
import { signalPoint } from '../rendering/signal-placement';
import { quarryPlacement } from '../rendering/quarry-placement';
import { landingCaptureScene } from './landing-capture-mode';
import type { LandingCaptureScene } from './landing-capture-mode';

export function mountLandingCapture(ctx: WorldContext, camera: Camera) {
  const scene = landingCaptureScene();
  if (!scene) return false;
  frameLandingScene(ctx, camera, scene);
  return true;
}

export function frameLandingScene(
  ctx: WorldContext,
  camera: Camera,
  scene: LandingCaptureScene,
) {
  const { center, scale } = capturePosition(ctx, scene);
  const rotation = scene === 'signale' ? -Math.PI / 3 : -Math.PI / 10;
  const elevation = ['titel', 'bahnhof', 'kleinwalde'].includes(scene)
    ? Math.PI / 8
    : scene === 'signale'
      ? Math.PI / 6
      : Math.PI / 4;
  turnView(ctx, camera, rotation, center, elevation);
  camera.focus(center, scale);
  commitRotation(ctx, camera);
}

function capturePosition(ctx: WorldContext, scene: LandingCaptureScene) {
  if (scene === 'signale') {
    const signal = ctx.network.signals.find((s) => s.id === 'Bkw1')!;
    const site = signalPoint(ctx.network, signal);
    return { center: { x: site.x + 4, y: site.y - 1 }, scale: 29 };
  }
  if (scene === 'titel') return { center: { x: 604, y: 347 }, scale: 10.5 };
  if (scene === 'bahnhof') return { center: { x: 615, y: 335 }, scale: 14 };
  if (scene === 'kleinwalde') return { center: { x: 287, y: -7 }, scale: 9 };
  if (scene === 'weichenstrasse')
    return { center: { x: 411, y: 338 }, scale: 12 };
  const site =
    scene === 'schotter'
      ? quarryPlacement(ctx.network)
      : ctx.network.interlockings.find((box) => box.id === 'Fw')!.point;
  return {
    center: { x: site.x + (scene === 'schotter' ? -5 : 6), y: site.y - 7 },
    scale: scene === 'schotter' ? 19 : 14,
  };
}
