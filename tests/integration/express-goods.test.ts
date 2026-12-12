import { describe, expect, it } from 'vitest';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { createWorld } from '../../src/simulation/world';
import { applyCommand } from '../../src/simulation/engine';
import { configureThrough } from '../../src/simulation/through';
import { parkShunterInShed } from '../../src/simulation/fixed-timetable';
import { consistLength, locate } from '../../src/simulation/track';
import {
  EXPRESS_GOODS_WAGON,
  expressGoodsDay,
} from '../../src/simulation/express-goods';
import { HALT_TRACK } from '../../src/simulation/through-routes';
import { expressGoodsAttachReason } from '../../src/simulation/express-goods-attach';
import { validateSave } from '../../src/persistence/save';
import type { GameState } from '../../src/shared/types';
import { runUntil } from '../helpers/scenario';
import { storeState, transfer } from '../../src/simulation/economy-state';

function morningWithGoods() {
  const s = loadingWorld();
  parkShunterInShed(s);
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  configureThrough(s, 'express', true, 1800);
  s.express!.nextDue = s.time;
  s.expressGoods = {
    vehicleId: EXPRESS_GOODS_WAGON,
    day: 0,
    phase: 'announced',
    detachedVisit: 0,
    missed: false,
  };
  runUntil(s, (x) => x.express!.phase === 'boarding', 40000);
  return s;
}

const setDowns = (s: GameState) =>
  s.events.filter((e) => e.radio?.line?.id === 'wagons-set-down');

const express = (s: GameState) =>
  s.consists.find((c) => c.id === s.express!.consistId)!;
const wagonConsist = (s: GameState) =>
  s.consists.find((c) => c.vehicleIds.includes(EXPRESS_GOODS_WAGON))!;

function clearPlatform(s: GameState) {
  const w = wagonConsist(s);
  w.path = [{ edgeId: 'goodsShed', direction: 1 }];
  w.head = 40;
  const order = s.orders.find((o) => o.vehicleId === EXPRESS_GOODS_WAGON)!;
  order.phase = 'ready';
  order.remaining = 0;
  const v = s.vehicles[EXPRESS_GOODS_WAGON];
  transfer(storeState(s, 'goodsShed', 'Expressgut')!, v.load);
  v.load = 0;
}

function pushToTail(s: GameState) {
  const d = express(s),
    shunter = s.consists.find((c) => c.id === 'c1')!;
  s.consists = s.consists.filter((c) => c !== wagonConsist(s));
  shunter.vehicleIds = [EXPRESS_GOODS_WAGON, ...shunter.vehicleIds];
  shunter.path = structuredClone(d.path);
  shunter.head = d.head - consistLength(s, d);
  shunter.movementMode = 'shunt';
}

describe('Expressgut mit dem D', () => {
  it('wählt die Expressguttage reproduzierbar und nicht täglich', () => {
    const days = Array.from({ length: 30 }, (_, d) => expressGoodsDay(7, d));
    expect(days).toEqual(
      Array.from({ length: 30 }, (_, d) => expressGoodsDay(7, d)),
    );
    expect(days.some(Boolean)).toBe(true);
    expect(days.every(Boolean)).toBe(false);
  });

  it('kuppelt morgens am Schluss ab und lässt den D weiterfahren', () => {
    const s = morningWithGoods();
    expect(s.expressGoods!.phase).toBe('detached');
    expect(express(s).vehicleIds).not.toContain(EXPRESS_GOODS_WAGON);
    const w = wagonConsist(s);
    expect(locate(s.network, w.path, w.head).edgeId).toBe(HALT_TRACK);
    expect(setDowns(s)).toHaveLength(1);
    expect(setDowns(s)[0].radio!.line!.vars).toMatchObject({
      kind: 'express',
      track: 'Gleis 2',
    });
    expect(s.orders.some((o) => o.vehicleId === EXPRESS_GOODS_WAGON)).toBe(
      true,
    );
    expect(validateSave(structuredClone(s))).toBeTruthy();
    runUntil(s, (x) => x.express!.completedVisits === 1, 40000);
    expect(s.expressGoods!.missed).toBe(false);
  });

  it('stellt denselben Wagen abends bei und fährt ihn mit dem D ab', () => {
    const s = morningWithGoods();
    runUntil(s, (x) => x.express!.completedVisits === 1, 40000);
    clearPlatform(s);
    s.express!.nextDue = s.time;
    runUntil(s, (x) => x.express!.phase === 'boarding', 40000);
    pushToTail(s);
    applyCommand(s, { type: 'attachExpressGoods', consistId: 'c1' });
    expect(express(s).vehicleIds.at(-1)).toBe(EXPRESS_GOODS_WAGON);
    expect(s.expressGoods!.phase).toBe('returning');
    expect(validateSave(structuredClone(s))).toBeTruthy();
    runUntil(s, (x) => x.express!.completedVisits === 2, 40000);
    expect(s.expressGoods).toBeUndefined();
    expect(s.vehicles[EXPRESS_GOODS_WAGON]).toBeUndefined();
    expect(setDowns(s)).toHaveLength(1);
  });

  it('stellt den II c 13 mit 100 km/h bei und weist einen zu langsamen Wagen ab', () => {
    const s = morningWithGoods();
    runUntil(s, (x) => x.express!.completedVisits === 1, 40000);
    expect(s.vehicles[EXPRESS_GOODS_WAGON]).toMatchObject({
      model: 'G · Dreiachsiger gedeckter Güterwagen II c 13',
      maxSpeed: 100,
    });
    clearPlatform(s);
    s.express!.nextDue = s.time;
    runUntil(s, (x) => x.express!.phase === 'boarding', 40000);
    pushToTail(s);
    const shunter = s.consists.find((c) => c.id === 'c1')!;
    s.vehicles[EXPRESS_GOODS_WAGON].maxSpeed = 40;
    expect(expressGoodsAttachReason(s, shunter)).toContain('40 km/h');
    s.vehicles[EXPRESS_GOODS_WAGON].maxSpeed = 100;
    expect(expressGoodsAttachReason(s, shunter)).toBeNull();
  });

  it('meldet an Tagen ohne Expressgut kein Absetzen', () => {
    const s = createWorld();
    parkShunterInShed(s);
    applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
    configureThrough(s, 'express', true, 1800);
    s.express!.nextDue = s.time;
    runUntil(s, (x) => x.express!.completedVisits === 1, 40000);
    expect(setDowns(s)).toHaveLength(0);
  });

  it('fährt bei verpasster Abholung ohne den Wagen und behält ihn', () => {
    const s = morningWithGoods();
    runUntil(s, (x) => x.express!.completedVisits === 1, 40000);
    clearPlatform(s);
    s.express!.nextDue = s.time;
    runUntil(s, (x) => x.express!.completedVisits === 2, 40000);
    expect(s.expressGoods!.missed).toBe(true);
    expect(s.expressGoods!.phase).toBe('detached');
    expect(wagonConsist(s).status).toContain('Abholung verpasst');
    expect(validateSave(structuredClone(s))).toBeTruthy();
  });
});
