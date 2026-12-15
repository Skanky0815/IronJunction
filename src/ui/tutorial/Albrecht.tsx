import { useEffect, useState } from 'react';
import { ChevronDown, GraduationCap } from 'lucide-react';
import { CHARACTERS } from '../../shared/characters';
import type { Command } from '../../shared/types';
import { PARKED_CARGO_DELAY } from '../../simulation/parked-cargo';
import { sample } from '../../simulation/geometry';
import { portraitOf } from '../radio/portraits';
import { useShortcut } from '../keyboard/useShortcut';
import { showVehicle, type AppCtx } from '../app/derive';
import { course, progress } from './kleinwalde';
import { busy, locomotive } from './steps';
import '../styles/tutorial.css';

const albrecht = 'albrecht-von-hagen';
const teacher = CHARACTERS[albrecht];

const boxActions: Command['type'][] = [
  'signal',
  'switch',
  'releasePreparedRoute',
  'lockDetectedRoute',
  'offerService',
  'requestLinePermission',
];

function destination(ctx: AppCtx, action?: Command) {
  const { network } = ctx.state;
  const focus = ctx.controls.current?.focus;
  if (action?.type === 'driveTo' && ctx.sel.consist?.id === action.consistId) {
    const p = sample(network.edges[action.edgeId].geometry, action.distance);
    return { label: 'Ziel zeigen', show: () => focus?.(p, 9) };
  }
  if (action?.type === 'switch' && action.switchId === 'W2') {
    return {
      label: 'W2 zeigen',
      show: () => focus?.(network.nodes.junction.point, 14),
    };
  }
  if (action && boxActions.includes(action.type)) return null;
  if (!action)
    return {
      label: 'Ladegleis',
      show: () => focus?.(network.nodes.divider.point, 9),
    };
  return { label: 'Zur T 11', show: () => showVehicle(ctx, 't11-01') };
}

type Props = { ctx: AppCtx };
type Lesson = ReturnType<typeof course>[number];

function follow(ctx: AppCtx) {
  return {
    label: 'Lok folgen',
    show: () => ctx.controls.current?.follow('t11-01'),
  };
}

function workStatus({ state: s }: AppCtx) {
  const order = s.orders.find(
    (o) => o.commodity === 'Kohle' || o.commodity === 'Rundholz',
  );
  if (!order || order.phase === 'ready')
    return (
      s.orders.filter((o) => o.phase === 'ready').length + ' von 3 Wagen bereit'
    );
  if (order.parkedAt !== undefined) {
    const seconds = Math.max(0, order.parkedAt + PARKED_CARGO_DELAY - s.time);
    return seconds > 0
      ? 'Beginn in ' + Math.ceil(seconds / 60) + ' min'
      : 'Wartet auf Kolonne';
  }
  if (order.phase === 'working')
    return (
      order.commodity +
      ' · ' +
      Math.floor(100 * (1 - order.remaining / order.duration)) +
      ' %'
    );
  return 'Wagen abgestellt';
}

function Actions({ ctx, step }: { ctx: AppCtx; step: Lesson }) {
  const s = ctx.state;
  const c = locomotive(s);
  const active = busy(s, c);
  const action = active ? undefined : step.command?.(s, c);
  const view = active ? follow(ctx) : destination(ctx, action);
  if (!view) return null;
  return (
    <div className="lesson-actions">
      <button className="secondary compact" onClick={view.show}>
        {view.label}
      </button>
      {ctx.ui.nav.mode === 'route' ? (
        <button
          className="secondary compact"
          onClick={() => ctx.ui.nav.setMode('select')}
        >
          Zielauswahl abbrechen
        </button>
      ) : active ? (
        <span>{c.status}</span>
      ) : (
        !action && <span>{workStatus(ctx)}</span>
      )}
    </div>
  );
}

function instruction(ctx: AppCtx, step: Lesson, action?: Command) {
  const hand = action?.type === 'switch' && action.switchId === 'W2';
  if (!action || hand) return step.text;
  if (boxActions.includes(action.type)) {
    if (ctx.sel.interlocking?.id === 'Kwf') return step.text;
    if (action.type === 'lockDetectedRoute' && action.signalId === 'A')
      return 'Guten Morgen! Willkommen in Kleinwalde. Hier endet die Strecke. Unsere T 11 bringt Reisende und drei Güterwagen. Ziehen Sie die Karte mit der linken Maustaste, zoomen Sie mit dem Mausrad. Öffnen Sie dann „Stellwerk Kwf“ in der Sprungleiste.';
    return 'Öffnen Sie „Stellwerk Kwf“ in der Sprungleiste. Dort finden Sie die Hebel für Weichen und Signale sowie den Blockapparat.';
  }
  if (ctx.sel.consist?.id !== locomotive(ctx.state).id)
    return 'Wählen Sie die T 11 auf der Karte. „Zur T 11“ bringt Sie direkt zur Lok. Im Inspektor sehen Sie den Fahrauftrag und die Reihenfolge der Fahrzeuge.';
  if (action.type === 'driveTo' && ctx.ui.nav.mode !== 'route')
    return 'Wählen Sie im Inspektor unter „Fahrauftrag“ die Schaltfläche „Fahrziel setzen“. Mit „Ziel zeigen“ können Sie die Karte auf den gewünschten Gleisabschnitt zentrieren.';
  return step.text;
}

function Hint({ ctx, step }: { ctx: AppCtx; step: Lesson }) {
  const action = step.command?.(ctx.state, locomotive(ctx.state));
  const couple = useShortcut('couple');
  const reverse = useShortcut('reverse');
  const key =
    action?.type === 'couple'
      ? couple.title
      : action?.type === 'reverse'
        ? reverse.title
        : '';
  return (
    <p>
      {instruction(ctx, step, action)}
      {key && (
        <>
          {' '}
          · Taste <kbd>{key}</kbd>
        </>
      )}
    </p>
  );
}

function Guidance({ ctx, step }: { ctx: AppCtx; step: Lesson }) {
  const s = ctx.state;
  const c = locomotive(s);
  if (s.paused && (busy(s, c) || !step.command))
    return (
      <p>
        Die Uhr steht. Klicken Sie oben rechts auf ▶, um die Simulation
        fortzusetzen. Dort können Sie auch das Tempo ändern.
      </p>
    );
  if (s.consists.some((part) => part.uncoupling))
    return (
      <p>
        Fritz ist zwischen den Wagen. Warten wir, bis er wieder auf der Bühne
        steht.
      </p>
    );
  if (busy(s, c) && c.status.startsWith('Wartet')) return <p>{c.status}</p>;
  if (busy(s, c))
    return (
      <p>
        Behalten Sie die Zugspitze im Blick. Oben rechts können Sie das Tempo
        bis auf 8× erhöhen.
      </p>
    );
  return <Hint ctx={ctx} step={step} />;
}

function Congratulations() {
  return (
    <>
      <p>
        Alle fünf Wagen sind wieder am Zug. 28 Tonnen Rückfracht und die
        Reisenden sind auf dem Weg. Saubere Arbeit!
      </p>
      <a href="spiel.html?station=kleinwalde">Kleinwalde frei spielen</a>
    </>
  );
}

type CardProps = Props & {
  step?: Lesson;
  index: number;
  count: number;
  collapse: () => void;
};

function Heading({ collapse }: Pick<CardProps, 'collapse'>) {
  return (
    <header>
      <span>
        {teacher.name} · {teacher.role}
      </span>
      <button
        className="icon-button compact"
        aria-label="Tutorial einklappen"
        onClick={collapse}
      >
        <ChevronDown size={16} />
      </button>
    </header>
  );
}

function LessonCard({ ctx, step, index, count, collapse }: CardProps) {
  return (
    <aside className="kw-lesson" aria-label="Tutorial mit Albrecht von Hagen">
      <img src={portraitOf(albrecht)} alt={teacher.name} />
      <div>
        <Heading collapse={collapse} />
        <div aria-live="polite">
          <strong>
            {step
              ? step.chapter +
                ' · ' +
                (index + 1) +
                '/' +
                count +
                ' · ' +
                step.label
              : 'Dienst beendet'}
          </strong>
          {step ? <Guidance ctx={ctx} step={step} /> : <Congratulations />}
        </div>
        {step && <Actions ctx={ctx} step={step} />}
        <progress
          aria-label="Fortschritt im Tutorial"
          max={count}
          value={index}
        />
      </div>
    </aside>
  );
}

export function Albrecht({ ctx }: Props) {
  const [steps] = useState(() => course(ctx.state));
  const [index, setIndex] = useState(0);
  const [collapsed, setCollapsed] = useState(false);
  const current = progress(ctx.state, steps, index);
  useEffect(() => {
    if (current !== index) setIndex(current);
  }, [current, index]);
  if (ctx.ui.nav.mode === 'pick') return null;
  if (collapsed)
    return (
      <button
        className="kw-lesson-small secondary compact"
        onClick={() => setCollapsed(false)}
      >
        <GraduationCap size={16} /> Tutorial
      </button>
    );
  return (
    <LessonCard
      ctx={ctx}
      step={steps[current]}
      index={current}
      count={steps.length}
      collapse={() => setCollapsed(true)}
    />
  );
}
