import { stateLevel } from '../../levels/catalog';
import { localName } from '../../simulation/level-services';
import { useEffect } from 'react';
import type { AppCtx } from '../app/derive';
import { LoadingScreen } from './LoadingScreen';
import { MainMenu } from './MainMenu';
import { MAP_BUILDING, saveMark } from './menu-actions';
import { WelcomeDialog } from './WelcomeDialog';

function useMapArrival(ctx: AppCtx) {
  const { menu, panels } = ctx.ui;
  useEffect(() => {
    if (!panels.mapReady || menu.loading !== MAP_BUILDING) return;
    const pose = menu.pendingPose.current;
    menu.pendingPose.current = undefined;
    if (pose !== undefined) ctx.controls.current?.setPose(pose);
    menu.setLoading(null);
  }, [panels.mapReady, menu, ctx.controls]);
}

function useInitialMark(ctx: AppCtx) {
  const { savedMark, setSavedMark } = ctx.ui.menu;
  useEffect(() => {
    if (savedMark === null) setSavedMark(saveMark(ctx.state));
  }, [savedMark, setSavedMark, ctx.state]);
}

export function MenuLayer({ ctx }: { ctx: AppCtx }) {
  const { menu, panels } = ctx.ui;
  useMapArrival(ctx);
  useInitialMark(ctx);
  const voices = stateLevel(ctx.state)?.voices;
  const welcome = menu.welcome && panels.mapReady && !menu.loading;
  return (
    <>
      {menu.menu && <MainMenu ctx={ctx} />}
      {menu.loading && <LoadingScreen status={menu.loading} />}
      {welcome && voices && !menu.menu && (
        <WelcomeDialog
          station={localName(ctx.state)}
          speaker={voices.inspector}
          text={voices.welcome}
          onClose={() => menu.setWelcome(false)}
        />
      )}
    </>
  );
}
