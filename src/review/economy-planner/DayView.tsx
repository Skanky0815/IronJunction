import { useMemo } from 'react';
import { DAY_END, DAY_START, simulateDay, type Day } from './day';
import { GoodsDays, SiteDays } from './DayTables';
import { useDayClock, type DayClock } from './use-day-clock';
import type { Planner } from './use-planner';

function clockTime(hour: number) {
  const minutes = Math.round(hour * 60);
  const rest = String(minutes % 60).padStart(2, '0');
  return `${Math.floor(minutes / 60)}:${rest} Uhr`;
}

function Clock({ clock }: { clock: DayClock }) {
  const { hour, running, seek, toggle } = clock;
  return (
    <div className="day-clock">
      <button onClick={toggle}>{running ? 'Anhalten' : 'Tag abspielen'}</button>
      <input
        type="range"
        aria-label="Uhrzeit"
        aria-valuetext={clockTime(hour)}
        min={DAY_START}
        max={DAY_END}
        step={0.1}
        value={hour}
        onChange={(e) => seek(Number(e.target.value))}
      />
      <strong>{clockTime(hour)}</strong>
      <button disabled={hour >= DAY_END} onClick={() => seek(DAY_END)}>
        Zum Tagesende
      </button>
    </div>
  );
}

function Summary({ day }: { day: Day }) {
  const makers = day.sites.filter((d) =>
    d.site.outputs.some((p) => p.amount > 0),
  );
  const full = makers.filter((d) => d.factor === 1).length;
  const idle = makers.filter((d) => d.factor === 0).length;
  return (
    <p className="day-summary">
      Tagesziel erreicht: <b>{full}</b> · vermindert:{' '}
      <b>{makers.length - full - idle}</b> · Stillstand: <b>{idle}</b>
    </p>
  );
}

export function DayView({ planner }: { planner: Planner }) {
  const clock = useDayClock();
  const { draft, analysis } = planner;
  const day = useMemo(
    () => simulateDay(draft.sites, analysis),
    [draft.sites, analysis],
  );
  const tables = { planner, day, share: clock.share };
  return (
    <section className="day-view" aria-label="Tagessimulation">
      <Clock clock={clock} />
      <Summary day={day} />
      <p className="note">
        Fehlt ein Eingang, produziert der Betrieb nur anteilig. Der knappste
        Eingang bestimmt die Menge, fehlende Ersatzteile bremsen nicht. Die
        Arbeit verteilt sich gleichmäßig von 6 bis 18 Uhr, Fahrzeiten und
        Anfangsbestände bleiben außen vor.
      </p>
      <h2>Betriebe</h2>
      <SiteDays {...tables} />
      <h2>Waren im ganzen Netz</h2>
      <GoodsDays {...tables} />
    </section>
  );
}
