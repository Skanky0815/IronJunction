import { UiGuide } from './UiGuide';
import { locomotiveGuide } from './interface-guides';
import { useEffect, useRef, useState } from 'react';
import { ChevronDown, GraduationCap } from 'lucide-react';
import { CHARACTERS } from '../../shared/characters';
import type { Command } from '../../shared/types';
import { sample } from '../../simulation/geometry';
import { portraitOf } from '../radio/portraits';
import { useShortcut } from '../keyboard/useShortcut';
import { showVehicle, type AppCtx } from '../app/derive';
import { course, progress } from './kleinwalde';
import { busy, locomotive } from './steps';
import { Highlight, needsVehicle, boxActions } from './Highlight';
import { ShuntingLesson, ShuntingTargets } from './ShuntingLesson';
import '../styles/tutorial.css';

const albrecht = 'albrecht-von-hagen';
const teacher = CHARACTERS[albrecht];

function destination(ctx: AppCtx, action?: Command) {
  const { network } = ctx.state;
  const focus = ctx.controls.current?.focus;
  if (action?.type === 'driveTo' && ctx.sel.consist?.id === action.consistId) {
    const p = sample(network.edges[action.edgeId].geometry, action.distance);
    return { label: 'Ziel zeigen', show: () => focus?.(p, 9) };
  }
  if (
    action?.type === 'switch' &&
    (action.switchId === 'W2' || action.switchId === 'W3')
  ) {
    return {
      label: action.switchId + ' zeigen',
      show: () =>
        focus?.(
          network.nodes[action.switchId === 'W2' ? 'junction' : 'east'].point,
          20,
        ),
    };
  }
  if (action && boxActions.includes(action.type)) return null;
  if (!action) return follow(ctx);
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

function Navigation({ ctx, step }: { ctx: AppCtx; step: Lesson }) {
  const s = ctx.state;
  const c = locomotive(s);
  const active = busy(s, c);
  const action = active ? undefined : step.command?.(s, c);
  const view = active ? follow(ctx) : destination(ctx, action);
  if (!view) return null;
  return (
    <div className="lesson-actions">
      <button
        data-guide="locate"
        className="secondary compact"
        onClick={view.show}
      >
        {view.label}
      </button>
      {ctx.ui.nav.mode === 'route' ? (
        <button
          className="secondary compact"
          onClick={() => ctx.ui.nav.setMode('select')}
        >
          Zielauswahl abbrechen
        </button>
      ) : (
        active && <span>{c.status}</span>
      )}
    </div>
  );
}

function Actions({ ctx, step }: { ctx: AppCtx; step: Lesson }) {
  if (step.visit) return null;
  const c = locomotive(ctx.state);
  if (
    !busy(ctx.state, c) &&
    step.command?.(ctx.state, c).type === 'interlockingMode'
  )
    return null;
  return <Navigation ctx={ctx} step={step} />;
}

function controlHint(ctx: AppCtx, action?: Command) {
  if (!action || action.type === 'interlockingMode') return;
  if (action.type === 'switch' && ['W2', 'W3'].includes(action.switchId))
    return 'Klicken Sie auf das Gewicht am markierten Handhebel.';
  if (boxActions.includes(action.type))
    return ctx.sel.interlocking?.id !== 'Kwf'
      ? 'Öffnen Sie „Stellwerk Kwf“ in der Sprungleiste.'
      : undefined;
  if (needsVehicle(ctx, action))
    return 'Wählen Sie die T 11 auf der Karte oder über „Zur T 11“.';
  if (action.type === 'driveTo')
    return ctx.ui.nav.mode === 'route'
      ? 'Setzen Sie das Fahrziel am goldenen Ring.'
      : 'Wählen Sie im Inspektor „Fahrziel setzen“. „Ziel zeigen“ richtet die Kamera aufs Gleis.';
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
  const control = controlHint(ctx, action);
  return (
    <>
      <p>{step.text}</p>
      {(control || key) && (
        <p className="lesson-control">
          {control}
          {key && (
            <>
              {' '}
              Taste <kbd data-guide="key">{key}</kbd>
            </>
          )}
        </p>
      )}
    </>
  );
}

function Guidance({ ctx, step }: { ctx: AppCtx; step: Lesson }) {
  const s = ctx.state;
  const c = locomotive(s);
  if (step.visit || step.shunting) return <p>{step.text}</p>;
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
  if (!step.command) return <p>{step.text}</p>;
  if (busy(s, c)) return <DrivingGuidance text={step.text} />;
  return <Hint ctx={ctx} step={step} />;
}

function DrivingGuidance({ text }: { text: string }) {
  return (
    <>
      <p>{text}</p>
      <p className="lesson-control">
        Im Inspektor sehen Sie Geschwindigkeit und Fahrziel. Mit „Lok folgen“
        können Sie die Fahrt beobachten.
      </p>
    </>
  );
}

function Congratulations() {
  return (
    <>
      <p>
        Die T 11 ist mit beiden Personenwagen auf dem Weg nach Lindenau. Die
        drei Güterwagen stehen an der Rampe und an der Ladestraße. Gute Arbeit!
      </p>
      <a className="primary" href="spiel.html?menue=haupt">
        Tutorial beenden
      </a>
    </>
  );
}

type CardProps = Props & {
  explainLocomotive?: () => void;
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

function LessonTitle({ step }: Pick<CardProps, 'step'>) {
  if (!step) return <strong>Dienst beendet</strong>;
  return (
    <>
      <strong>
        Kapitel {step.number}/4 · {step.chapter}
      </strong>
      <div className="lesson-step">{step.label}</div>
    </>
  );
}

function LocomotiveGuideButton({ run }: { run: () => void }) {
  return (
    <button
      type="button"
      className="secondary compact lesson-loco-guide"
      onClick={run}
    >
      Lokwerte erklären
    </button>
  );
}

function LessonCard({
  ctx,
  step,
  index,
  count,
  collapse,
  explainLocomotive,
}: CardProps) {
  return (
    <aside
      className="kw-lesson"
      data-following={!!ctx.ui.panels.following}
      aria-label="Tutorial mit Albrecht von Hagen"
    >
      <img src={portraitOf(albrecht)} alt={teacher.name} />
      <div>
        <Heading collapse={collapse} />
        <div aria-live="polite">
          <LessonTitle step={step} />
          {step ? <Guidance ctx={ctx} step={step} /> : <Congratulations />}
        </div>
        {step && <LessonActions ctx={ctx} step={step} />}
        {explainLocomotive && <LocomotiveGuideButton run={explainLocomotive} />}
        <LessonProgress step={step} index={index} count={count} />
      </div>
    </aside>
  );
}

function LessonProgress({
  step,
  index,
  count,
}: Pick<CardProps, 'step' | 'index' | 'count'>) {
  return (
    <progress
      aria-label="Fortschritt im Tutorial"
      max={step?.total ?? count}
      value={step ? step.part - 1 : index}
    />
  );
}

function LessonActions({ ctx, step }: { ctx: AppCtx; step: Lesson }) {
  return step.shunting ? (
    <ShuntingLesson ctx={ctx} targets={step.shunting} />
  ) : (
    <Actions ctx={ctx} step={step} />
  );
}

function useVisit(step: Lesson | undefined, next: () => void) {
  useEffect(() => {
    if (!step?.visit) return;
    const element = document.querySelector(`[data-guide="${step.visit}"]`);
    element?.addEventListener('click', next, { once: true });
    return () => element?.removeEventListener('click', next);
  }, [step, next]);
}

function useCourse(ctx: AppCtx) {
  const [steps] = useState(() => course(ctx.state));
  const [index, setIndex] = useState(0);
  const current = progress(ctx.state, steps, index);
  const step = steps[current];
  useTutorialInterlocking(ctx, step);
  useVisit(step, () => setIndex(current + 1));
  useEffect(() => {
    if (current !== index) setIndex(current);
  }, [current, index]);
  return { current, step, steps };
}

function useTutorialInterlocking({ state, command }: AppCtx, step?: Lesson) {
  const c = locomotive(state);
  const action = busy(state, c) ? undefined : step?.command?.(state, c);
  const mode = action?.type === 'interlockingMode' ? action.mode : undefined;
  const blocked =
    state.reservations.length > 0 || state.preparedRoutes.length > 0;
  const requested = useRef<typeof mode>(undefined);
  useEffect(() => {
    if (!mode || mode === state.interlockingMode || blocked) {
      requested.current = undefined;
      return;
    }
    if (requested.current === mode) return;
    requested.current = mode;
    command({ type: 'interlockingMode', mode });
  }, [blocked, command, mode, state.interlockingMode]);
}

function mapCovered(ctx: AppCtx, step?: Lesson) {
  const { industryDialog, logOpen, handbook, serviceDialog } = ctx.ui.panels;
  return (
    industryDialog ||
    logOpen ||
    handbook ||
    serviceDialog ||
    (ctx.ui.nav.mode === 'pick' && !step?.shunting)
  );
}

function CollapsedLesson({ expand }: { expand: () => void }) {
  return (
    <button className="kw-lesson-small secondary compact" onClick={expand}>
      <GraduationCap size={16} /> Tutorial
    </button>
  );
}

function useLocomotiveGuide(selected: boolean, lessonIndex: number) {
  const [guide, setGuide] = useState<'unseen' | 'open' | 'used' | number>(
    'unseen',
  );
  const offered = guide === lessonIndex;
  useEffect(() => {
    if (selected && guide === 'unseen') setGuide(lessonIndex);
    if (typeof guide === 'number' && (!selected || !offered)) setGuide('used');
    if (!selected && guide === 'open') setGuide('used');
  }, [selected, guide, lessonIndex, offered]);
  return {
    open: selected && guide === 'open',
    offer: selected && offered ? () => setGuide('open') : undefined,
    close: () => setGuide('used'),
  };
}

export function Albrecht({ ctx }: Props) {
  const [collapsed, setCollapsed] = useState(false);
  const { current, step, steps } = useCourse(ctx);
  const guide = useLocomotiveGuide(
    ctx.sel.vehicle?.id === 't11-01' && !ctx.sel.consist?.offstage,
    current,
  );
  if (mapCovered(ctx, step)) return null;
  if (guide.open)
    return <UiGuide pages={locomotiveGuide} onClose={guide.close} />;
  if (collapsed) return <CollapsedLesson expand={() => setCollapsed(false)} />;
  return (
    <>
      {step?.shunting ? (
        <ShuntingTargets ctx={ctx} targets={step.shunting} />
      ) : (
        step && <Highlight ctx={ctx} step={step} />
      )}
      <LessonCard
        ctx={ctx}
        step={step}
        index={current}
        count={steps.length}
        collapse={() => setCollapsed(true)}
        explainLocomotive={step ? guide.offer : undefined}
      />
    </>
  );
}
