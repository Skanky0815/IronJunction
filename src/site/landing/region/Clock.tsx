import { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, SkipForward } from 'lucide-react';
import { clockMinutes } from '../../../ui/app/derive';
import { arrival, departure, type Plan } from './plan';

const reduce = () =>
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
function initial(plan: Plan) {
  const first = plan.runs.find((r) => r.loads);
  return first
    ? Math.floor((departure(first) + arrival(first)) / 120) * 60
    : plan.start;
}

function useTimer(
  playing: boolean,
  speed: number,
  until: number,
  setTime: React.Dispatch<React.SetStateAction<number>>,
) {
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      if (!document.hidden) setTime((t) => Math.min(until, t + speed / 5));
    }, 200);
    return () => clearInterval(timer);
  }, [playing, speed, until, setTime]);
}

export function useClock(plan: Plan, visible: boolean) {
  const [time, setTime] = useState(() => initial(plan));
  const [running, play] = useState(() => !reduce());
  const [speed, setSpeed] = useState(60);
  const [ride, haul] = useState(false);
  const until = ride ? arrival(plan.mill.run) : plan.end;
  const seek = (t: number) => {
    haul(false);
    setTime(t);
    play(false);
  };
  const playing = running && time < until;
  useTimer(visible && playing, ride ? 180 : speed, until, setTime);
  const supply = () => {
    if (reduce()) {
      seek(arrival(plan.mill.run));
      return;
    }
    setTime(departure(plan.mill.run));
    haul(true);
    play(true);
  };
  const toggle = () => {
    if (time >= plan.end) setTime(plan.start);
    play(!playing);
  };
  return { time, playing, speed, seek, toggle, setSpeed, plan, supply };
}
export type Clock = ReturnType<typeof useClock>;

function Skip({ plan, time, seek }: Clock) {
  const next = plan.runs.map(departure).find((t) => t > time);
  const title = next
    ? 'Nächste Abfahrt um ' + clockMinutes(next)
    : 'Zurück zum Dienstbeginn';
  return (
    <button
      aria-label={title}
      title={title}
      onClick={() => seek(next ?? plan.start)}
    >
      {next ? <SkipForward size={16} /> : <RotateCcw size={16} />}
    </button>
  );
}

function Timeline({ plan, time, seek }: Clock) {
  return (
    <input
      type="range"
      min={plan.start}
      max={plan.end}
      step={60}
      aria-label="Uhrzeit im Streckenplan"
      aria-valuetext={clockMinutes(time)}
      value={Math.floor(time / 60) * 60}
      onChange={(e) => seek(e.currentTarget.valueAsNumber)}
    />
  );
}
function Speed({ speed, setSpeed }: Clock) {
  return (
    <select
      value={speed}
      aria-label="Geschwindigkeit des Zeitraffers"
      onChange={(e) => setSpeed(Number(e.target.value))}
    >
      {[30, 60, 180, 300].map((n) => (
        <option key={n} value={n}>
          {n}×
        </option>
      ))}
    </select>
  );
}
export function Controls(clock: Clock) {
  const { time, playing, toggle } = clock;
  return (
    <div
      className="region-clock"
      role="group"
      aria-label="Zeit im Streckenplan"
    >
      <button
        aria-label={playing ? 'Zeitraffer anhalten' : 'Zeitraffer starten'}
        onClick={toggle}
      >
        {playing ? <Pause size={17} /> : <Play size={17} />}
      </button>
      <time>{clockMinutes(time)}</time>
      <Timeline {...clock} />
      <Skip {...clock} />
      <Speed {...clock} />
    </div>
  );
}
