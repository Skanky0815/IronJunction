import { useEffect, useRef } from 'react';
import { Moon } from 'lucide-react';
import type { AppCtx } from './derive';
import type { GameState } from '../../shared/types';
import { Dialog } from '../common/Dialog';
import { mark } from '../ledger/format';
import {
  dayEndStatus,
  dayEndReason,
  daySummary,
  nightFee,
} from '../../simulation/day-end';
import {
  dayOf,
  inServiceHours,
  nextServiceStart,
} from '../../simulation/service-day';

export function useDayEndPrompt(ctx: AppCtx) {
  const { time } = ctx.state;
  const night = !ctx.state.linked && !inServiceHours(time);
  const morning = nextServiceStart(time);
  const prompted = useRef<number | null>(null);
  const { setDayEnd } = ctx.ui.panels;
  useEffect(() => {
    if (!night || prompted.current === morning) return;
    prompted.current = morning;
    setDayEnd(true);
  }, [night, morning, setDayEnd]);
}

export function DayEndButton({ ctx }: { ctx: AppCtx }) {
  if (ctx.state.linked || inServiceHours(ctx.state.time)) return null;
  return (
    <button
      className="day-end-button primary"
      aria-haspopup="dialog"
      onClick={() => ctx.ui.panels.setDayEnd(true)}
    >
      <Moon size={15} />
      <span>Dienst beenden</span>
    </button>
  );
}

function DayEndText({ state }: { state: GameState }) {
  const fee = nightFee(state);
  const day = dayOf(nextServiceStart(state.time)) + 1;
  return (
    <>
      <p>
        Ab 21:00 Uhr kannst du nach der letzten Zugfahrt den Dienst beenden. Tag{' '}
        {String(day).padStart(2, '0')} beginnt um 08:00 Uhr mit dem gewohnten
        Fahrplan. Abgestellte Fahrzeuge, Weichen und Ladungen bleiben, wie sie
        sind. Fahraufträge, Fahrstraßen und Streckenblöcke werden aufgelöst.
      </p>
      <DaySummary state={state} locomotives={fee.count} />
    </>
  );
}

function summaryRows(
  sum: ReturnType<typeof daySummary>,
  locomotives: number,
): [string, number][] {
  const locos = `${locomotives} ${locomotives === 1 ? 'Lok' : 'Loks'}`;
  return [
    ['Einnahmen heute', sum.income],
    ['Ausgaben heute', 0 - sum.expenses],
    [`Nachtpauschale (${locos})`, 0 - sum.fee],
  ];
}

function DaySummary({
  state,
  locomotives,
}: {
  state: GameState;
  locomotives: number;
}) {
  const sum = daySummary(state),
    rows = summaryRows(sum, locomotives);
  return (
    <table className="day-end-summary" aria-label="Tagesbilanz">
      <tbody>
        {rows.map(([label, value]) => (
          <tr key={label}>
            <th scope="row">{label}</th>
            <td>{mark(value, 0)}</td>
          </tr>
        ))}
        <tr className="day-end-result">
          <th scope="row">Tagesergebnis</th>
          <td>{mark(sum.result, 0)}</td>
        </tr>
      </tbody>
    </table>
  );
}

function Waiting({ trains, ctx }: { trains: string[]; ctx: AppCtx }) {
  if (!trains.length) return null;
  return (
    <p className="day-end-waiting" role="status">
      Warten auf: {trains.join(', ')}. Warte, bis alle Fahrten des Tages
      abgeschlossen sind. Geht nichts mehr, hilft die{' '}
      <button
        className="link-button"
        onClick={() => ctx.ui.panels.setEmergency(true)}
      >
        Noträumung
      </button>
      .
    </p>
  );
}

function Actions({
  blocked,
  onClose,
  onEnd,
}: {
  blocked: boolean;
  onClose: () => void;
  onEnd: () => void;
}) {
  return (
    <div className="day-end-actions">
      <button className="secondary" onClick={onClose}>
        Weiterspielen
      </button>
      <button className="primary" disabled={blocked} onClick={onEnd}>
        <Moon size={15} />
        Dienst beenden
      </button>
    </div>
  );
}

export function DayEndDialog({ ctx }: { ctx: AppCtx }) {
  const { panels } = ctx.ui;
  if (!panels.dayEnd) return null;
  const close = () => panels.setDayEnd(false);
  const status = dayEndStatus(ctx.state);
  const reason = dayEndReason(ctx.state, status);
  const end = () => {
    ctx.command({ type: 'endDay' });
    close();
  };
  return (
    <Dialog
      label="Dienstende"
      title="Dienstende"
      size="medium"
      className="day-end-dialog"
      onClose={close}
    >
      <DayEndText state={ctx.state} />
      {!status.running.length && reason && <p role="status">{reason}</p>}
      {status.running.length > 0 && status.pending.length > 0 && (
        <p>Noch geplant: {status.pending.join(', ')}.</p>
      )}
      <Waiting trains={status.running} ctx={ctx} />
      <Actions blocked={!!reason} onClose={close} onEnd={end} />
    </Dialog>
  );
}
