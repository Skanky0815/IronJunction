import { hasSavedGame, loadGame, saveGame } from '../../persistence/save';
import { createGame } from '../../simulation/fixed-timetable';
import { createWorld } from '../../simulation/world';
import type { CameraPose } from '../../shared/camera-pose';
import type { GameState } from '../../shared/types';
import { requestedTestLevel } from '../../test-levels/requested';
import type { AppCtx } from '../app/derive';
import type { StationChoice } from './StationPicker';

export const MAP_BUILDING = 'Karte wird aufgebaut';
export const saveMark = (s: GameState) => `${s.time}|${s.nextId}`;

export function unsaved(ctx: AppCtx) {
  const mark = ctx.ui.menu.savedMark;
  return mark !== null && mark !== saveMark(ctx.state);
}

function freshGame() {
  const fixed = new URLSearchParams(location.search).get('fahrplan') !== 'aus';
  const s = fixed ? createGame() : createWorld();
  s.paused = true;
  return s;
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

export async function startNewGame(ctx: AppCtx) {
  const { menu } = ctx.ui;
  let pose: null | undefined;
  if (menu.menu === 'pause') {
    menu.setLoading('Neues Spiel wird vorbereitet');
    const s = freshGame();
    await ctx.restore(s);
    menu.setSavedMark(saveMark(s));
    pose = null;
  }
  menu.setWelcome(true);
  enterGame(ctx, pose);
}

export async function startAtStation(ctx: AppCtx, station: StationChoice) {
  if (
    station === 'falkenried' &&
    !requestedTestLevel() &&
    !(ctx.state.district && ctx.ui.menu.menu === 'pause')
  )
    return startNewGame(ctx);
  const url = new URL('spiel.html', location.href);
  url.search = location.search;
  for (const key of ['menue', 'station', 'tutorial'])
    url.searchParams.delete(key);
  if (__TEST_LEVELS__) url.searchParams.delete('testebene');
  if (station === 'falkenried') url.searchParams.set('menue', 'spiel');
  else
    url.searchParams.set(
      'station',
      station === 'tutorial' ? 'kleinwalde' : station,
    );
  if (station === 'tutorial') url.searchParams.set('tutorial', 'albrecht');
  location.assign(url.href);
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
  if (requestedTestLevel() && !ctx.state.district)
    throw Error('Übungsstände können nicht gespeichert werden.');
  const running = ctx.ui.menu.resume.current;
  const snapshot =
    ctx.state.district && ctx.checkpoint ? await ctx.checkpoint() : ctx.state;
  const state = running ? { ...snapshot, paused: false } : snapshot;
  await saveGame(state, ctx.controls.current?.pose() ?? null);
  ctx.ui.menu.setSavedMark(saveMark(ctx.state));
}

export function openPauseMenu(ctx: AppCtx) {
  const { menu } = ctx.ui;
  if (menu.menu) return;
  menu.resume.current = !ctx.state.paused;
  if (!ctx.state.paused) ctx.command({ type: 'pause' });
  menu.setMenu('pause');
}

export function resumeGame(ctx: AppCtx) {
  const { menu } = ctx.ui;
  menu.setMenu(null);
  if (menu.resume.current && ctx.state.paused) ctx.command({ type: 'pause' });
  menu.resume.current = false;
}

export { hasSavedGame };
