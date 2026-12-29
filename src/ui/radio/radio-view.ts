import { NEIGHBOURS } from '../../simulation/neighbours';
import { CHARACTERS } from '../../shared/characters';
import type {
  DomainEvent,
  GameState,
  IndustryId,
  RadioTarget,
} from '../../shared/types';
import type { AppCtx } from '../app/derive';
import { voiceText } from '../../shared/voice-lines';
import type { Dialect } from '../../shared/voice-lines';
import { showVehicle } from '../app/derive';

export type RadioCategory =
  'driver' | 'shunter' | 'dispatcher' | 'industry' | 'warning' | 'system';
export type AvatarKind = RadioCategory | 'inspector';
export type Jump = { label: string; run: () => void };

export const RADIO_CATEGORIES: [RadioCategory, string][] = [
  ['driver', 'Lokführer'],
  ['shunter', 'Rangierer'],
  ['dispatcher', 'Fahrdienstleiter'],
  ['industry', 'Ladestellen'],
  ['warning', 'Warnungen'],
  ['system', 'Betrieb'],
];

export function categoryOf(e: DomainEvent): RadioCategory {
  if (e.radio?.role === 'inspector') return 'warning';
  if (isShunter(e)) return 'shunter';
  if (e.radio) return e.radio.role;
  return e.kind === 'warning' ? 'warning' : 'system';
}

export function isShunter(e: DomainEvent) {
  const r = e.radio;
  return (
    r?.line?.id === 'shunt-distance' ||
    (r?.speaker && CHARACTERS[r.speaker]?.role === 'Rangierer') ||
    r?.from === 'Rangierer'
  );
}
export function avatarOf(e: DomainEvent): AvatarKind {
  return e.radio?.role === 'inspector' ? 'inspector' : categoryOf(e);
}

export function senderOf(e: DomainEvent) {
  return e.radio?.from ?? (e.kind === 'warning' ? 'Warnung' : 'Betrieb');
}

export function spokenText(e: DomainEvent, dialect: Dialect = 'standard') {
  if (!e.radio || e.radio.notice) return e.message;
  const voiced = voiceText(e.radio.line, e.radio.speaker, dialect);
  return `„${voiced ?? e.message}“`;
}

export const loggedEvents = (state: GameState) =>
  state.events.filter((e) => e.id > state.radioClearedAt);

export function unreadRadio(
  state: GameState,
  readId: number | null,
  seen: number[] = [],
) {
  if (readId === null) return 0;
  return loggedEvents(state).filter(
    (e) => e.radio && e.id > readId && !seen.includes(e.id),
  ).length;
}

function vehicleJump(ctx: AppCtx, id: string, role?: string): Jump | null {
  const v = ctx.state.vehicles[id];
  const c = ctx.state.consists.find((c) => c.vehicleIds.includes(id));
  if (!v || !c || c.offstage) return null;
  const label =
    v.kind !== 'locomotive'
      ? 'Zum Wagen'
      : c.train && role !== 'industry'
        ? 'Zum Zug'
        : 'Zur Lok';
  return { label, run: () => showVehicle(ctx, id) };
}

function signalJump(ctx: AppCtx, id: string): Jump | null {
  const signal = ctx.state.network.signals.find((s) => s.id === id);
  if (!signal) return null;
  return {
    label: `Stellwerk ${signal.interlockingId}`,
    run: () =>
      ctx.ui.select({ kind: 'interlocking', id: signal.interlockingId }),
  };
}

function industryJump(ctx: AppCtx, id: string): Jump {
  return {
    label: NEIGHBOURS[id] ? 'Bahnhof öffnen' : 'Betrieb öffnen',
    run: () => {
      ctx.ui.select({ kind: 'industry', id });
      ctx.ui.panels.setIndustryDialog(id as IndustryId);
    },
  };
}

function targetJump(ctx: AppCtx, t: RadioTarget, role?: string) {
  if (t.kind === 'vehicle') return vehicleJump(ctx, t.id, role);
  if (t.kind === 'signal') return signalJump(ctx, t.id);
  return industryJump(ctx, t.id);
}

export function jumpsFor(ctx: AppCtx, e: DomainEvent): Jump[] {
  const call = e.radio?.line;
  if (call?.id === 'train-offer' && ctx.state.interlockingMode === 'manual') {
    const line = ctx.state.network.lines.find((l) => l.id === call.vars.lineId);
    if (line)
      return [
        {
          label: 'Zum Stellwerk',
          run: () => {
            ctx.ui.panels.setLogOpen(false);
            ctx.ui.select({ kind: 'interlocking', id: line.interlockingId });
          },
        },
      ];
  }
  const targets = e.radio?.targets ?? [];
  return targets
    .map((t) => targetJump(ctx, t, e.radio?.role))
    .filter((j): j is Jump => j !== null);
}
