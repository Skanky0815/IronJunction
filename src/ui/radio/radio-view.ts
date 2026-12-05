import type {
  DomainEvent,
  GameState,
  IndustryId,
  RadioTarget,
} from '../../shared/types';
import type { AppCtx } from '../app/derive';
import { chooseVehicle } from '../app/derive';

export type RadioFilter =
  'all' | 'driver' | 'dispatcher' | 'industry' | 'warning';
export type AvatarKind =
  'driver' | 'dispatcher' | 'industry' | 'warning' | 'system';
export type Jump = { label: string; run: () => void };

export const RADIO_FILTERS: [RadioFilter, string][] = [
  ['all', 'Alle'],
  ['driver', 'Lokführer'],
  ['dispatcher', 'Nachbarbahnhöfe'],
  ['industry', 'Betriebe'],
  ['warning', 'Warnungen'],
];

export function matchesFilter(e: DomainEvent, filter: RadioFilter) {
  if (filter === 'all') return true;
  if (filter === 'warning') return e.kind === 'warning';
  return e.radio?.role === filter;
}

export function avatarOf(e: DomainEvent): AvatarKind {
  if (e.radio) return e.radio.role;
  return e.kind === 'warning' ? 'warning' : 'system';
}

export function senderOf(e: DomainEvent) {
  return e.radio?.from ?? (e.kind === 'warning' ? 'Warnung' : 'Betrieb');
}

export function spokenText(e: DomainEvent) {
  return e.radio ? `„${e.message}“` : e.message;
}

export function unreadRadio(state: GameState, readId: number | null) {
  if (readId === null) return 0;
  return state.events.filter((e) => e.radio && e.id > readId).length;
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
  return { label, run: () => chooseVehicle(ctx, id) };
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
    label: 'Betrieb öffnen',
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
  const targets = e.radio?.targets ?? [];
  return targets
    .map((t) => targetJump(ctx, t, e.radio?.role))
    .filter((j): j is Jump => j !== null);
}
