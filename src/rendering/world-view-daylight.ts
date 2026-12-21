import type { Container } from './scene';
import { daylightTime, gpuDaylight, setGpuDaylight } from './gpu/gpu-daylight';
import { hourOfDay } from './daylight';
import type { DynamicScene } from './display-pool';
import type { WorldContext } from './world-view-types';
import { isLightPools, lightPools } from './world-view-light-pools';

const channel = (v: number) => Math.round(Math.min(1, Math.max(0, v)) * 255);

function hex([r, g, b]: [number, number, number]) {
  return (channel(r) << 16) | (channel(g) << 8) | channel(b);
}

function daylitLayers(ctx: WorldContext, scene: DynamicScene): Container[] {
  const l = ctx.layers,
    overlays = new Set<Container>([
      l.zones,
      l.trackAreas,
      l.trackEnds,
      l.wireHighlights,
      l.labels,
      l.dynamic,
    ]);
  return [
    ...l.world.children.filter((c) => !overlays.has(c) && !isLightPools(c)),
    scene.tailSignalsBehind.layer,
    scene.passengers.layer,
    scene.vehicles.layer,
    scene.couplings.layer,
    scene.personnel.layer,
  ];
}

export function createDaylight(ctx: WorldContext, scene: DynamicScene) {
  let applied = '';
  return (time: number) => {
    lightPools(ctx).update();
    const changed = setGpuDaylight(time),
      tint = hex(gpuDaylight().tint),
      key = `${tint}/${ctx.layers.world.children.length}`;
    if (!changed && key === applied) return false;
    applied = key;
    for (const layer of daylitLayers(ctx, scene)) layer.tint = tint;
    ctx.element.dataset.daylightHour = hourOfDay(daylightTime()).toFixed(2);
    return true;
  };
}
