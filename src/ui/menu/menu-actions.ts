import { levelData } from '../../levels/catalog';
import type { StationKey } from '../../shared/district';
import { hasSavedGame, loadGame, saveGame } from '../../persistence/save';
import { startRegion } from '../../simulation/region-start';
import type { CameraPose } from '../../shared/camera-pose';
import type { GameState } from '../../shared/types';
import {
  fixedTimetableRequested,
  stationUrl,
  developmentLevel,
  tutorialActive,
} from '../../test-levels/requested';
import type { AppCtx } from '../app/derive';
import type { StationChoice } from './StationPicker';

export const MAP_BUILDING = 'Karte wird aufgebaut';
export const saveMark = (s: GameState) => `${s.time}|${s.nextId}`;

export function unsaved(ctx: AppCtx) {
  if (ctx.state.linked) return false;
  const mark = ctx.ui.menu.savedMark;
  return mark !== null && mark !== saveMark(ctx.state);
}

function enterGame(ctx: AppCtx, pose: CameraPose | null | undefined) {
  const { menu, panels } = ctx.ui;
  ctx.ui.select(null);
  ctx.controls.current?.follow(null);
  menu.resume.current = false;
  menu.setMenu(null);
  if (panels.mapReady) {
    if (pose !== undefined) ctx.controls.current?.setPose(pose);
    menu.setLoading(null);
  } else {
    menu.pendingPose.current = pose;
    menu.setLoading(MAP_BUILDING);
  }
}

async function startNewGame(ctx: AppCtx, id: StationKey) {
  const { menu } = ctx.ui;
  let pose: null | undefined;
  if (menu.menu === 'pause') {
    menu.setLoading('Neues Spiel wird vorbereitet');
    const s = startRegion(id, fixedTimetableRequested());
    await ctx.restore(s);
    menu.setSavedMark(saveMark(s));
    pose = null;
  }
  menu.setWelcome(true);
  enterGame(ctx, pose);
}

export async function startAtStation(ctx: AppCtx, station: StationChoice) {
  const tutorial = typeof station !== 'string';
  const level = levelData(tutorial ? station.tutorial : station);
  if (
    !tutorial &&
    !ctx.state.linked &&
    !tutorialActive() &&
    !developmentLevel() &&
    ctx.state.levelId === level.id
  )
    return startNewGame(ctx, level.id);
  location.assign(stationUrl(level.id, tutorial ? 'tutorial' : 'spiel').href);
}

export async function loadSavedGame(ctx: AppCtx) {
  const { menu } = ctx.ui;
  menu.setLoading('Spielstand wird geladen');
  try {
    const saved = await loadGame();
    await ctx.restore(saved.state);
    menu.setSavedMark(saveMark(saved.state));
    enterGame(ctx, saved.camera);
  } catch (e) {
    menu.setLoading(null);
    throw e;
  }
}

export async function saveCurrentGame(ctx: AppCtx) {
  if (developmentLevel() || tutorialActive())
    throw Error('Übungsstände können nicht gespeichert werden.');
  const running = ctx.ui.menu.resume.current;
  const snapshot =
    ctx.state.levelId && ctx.checkpoint ? await ctx.checkpoint() : ctx.state;
  const state = running ? { ...snapshot, paused: false } : snapshot;
  await saveGame(state, ctx.controls.current?.pose() ?? null);
  ctx.ui.menu.setSavedMark(saveMark(ctx.state));
}

export function openPauseMenu(ctx: AppCtx) {
  const { menu } = ctx.ui;
  if (menu.menu) return;
  menu.resume.current = !ctx.state.linked && !ctx.state.paused;
  if (menu.resume.current) ctx.command({ type: 'pause' });
  menu.setMenu('pause');
}

export function resumeGame(ctx: AppCtx) {
  const { menu } = ctx.ui;
  menu.setMenu(null);
  if (menu.resume.current && ctx.state.paused) ctx.command({ type: 'pause' });
  menu.resume.current = false;
}

export { hasSavedGame };
