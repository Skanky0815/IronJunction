import { silenceCab, soundCab } from './cab-voices';
import { silenceNature, soundNature } from './nature-voices';
import { useEffect, useRef } from 'react';
import type { CabLook } from '../../rendering/world-view-types';
import { vehiclePoses } from '../../simulation/track';
import type { AppCtx } from '../app/derive';
import { industrySounds } from './industry-hearing';
import { works } from './industry-profiles';
import { soundIndustries } from './industry-voices';
import { audibleLocos } from './loco-hearing';
import { locoStarts, motionOf, type Motion, type Start } from './loco-starts';
import { soundLocos } from './loco-voices';
import { runningContext } from './sound-context';
import { cabEars, mapEars, type Ears } from './sound-ears';
import { playWhistle } from './sound-engine';
import { soundVolume } from './sound-level';
import { audibleTrains } from './rolling-hearing';
import { soundTrains } from './rolling-voices';
import { useLineSounds } from './useLineSounds';

const PAUSE_MS = { shuntingWhistle: 8000, trainWhistle: 30000 };

function earsOf(ctx: AppCtx, look: CabLook | null): Ears | null {
  const own = ctx.state.consists.find((c) => c.cab)?.cab?.locomotiveId;
  const eye = look && vehiclePoses(ctx.state).find((p) => p.id === own);
  if (look && eye) return cabEars(eye, look.yaw, look.side !== 0);
  const view = ctx.controls.current?.cameraView();
  const viewport = document.querySelector<HTMLElement>('.world-view');
  return view && viewport ? mapEars(view, viewport) : null;
}

function whistle(starts: Start[], last: Map<string, number>) {
  const now = performance.now();
  for (const { id, whistle } of starts) {
    if (now - (last.get(id) ?? -Infinity) < PAUSE_MS[whistle]) continue;
    last.set(id, now);
    playWhistle(whistle, id, true);
  }
}

function silence() {
  silenceCab();
  silenceNature();
  soundIndustries([]);
  soundLocos([], 1);
  soundTrains([]);
}

export function useLocoSounds(ctx: AppCtx, look: CabLook | null) {
  const { state } = ctx;
  const office = works(ctx.ui.panels.industryDialog);
  const motion = useRef<Motion | undefined>(undefined);
  const whistled = useRef(new Map<string, number>());
  const lineSounds = useLineSounds();
  useEffect(() => {
    const prev = motion.current;
    motion.current = motionOf(state);
    const ready = runningContext() && !state.paused;
    const industry = ready && soundVolume('industry') > 0;
    const trains = ready && soundVolume('loco') > 0;
    const nature = ready && soundVolume('nature') > 0;
    const listener = trains || industry || nature ? earsOf(ctx, look) : null;
    soundCab(state, look);
    soundNature(state, nature ? listener : null);
    const poses = listener && (trains || industry) ? vehiclePoses(state) : [];
    soundIndustries(
      industry ? industrySounds(state, listener, poses, office) : [],
    );
    const ears = trains ? listener : null;
    lineSounds(state, ears, poses);
    soundTrains(ears ? audibleTrains(state, ears, poses) : []);
    const nearby = ears ? audibleLocos(state, ears, poses) : [];
    soundLocos(nearby, state.speed, ctx.sel.vehicle?.id);
    if (prev) whistle(locoStarts(prev, state), whistled.current);
  }, [state, look, office]);
  useEffect(() => silence, []);
}
