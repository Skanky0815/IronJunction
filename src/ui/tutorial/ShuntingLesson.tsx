import { lessonEngine, lessonModel } from './steps';
import { useEffect } from 'react';
import { sample } from '../../simulation/geometry';
import { shuntingOrder } from '../../simulation/shunting-plan';
import type { ShuntingOrder } from '../../shared/types';
import type { AppCtx } from '../app/derive';
import { showVehicle } from '../app/derive';
import { MapMarker } from './Highlight';
import type { Step } from './steps';

type Props = { ctx: AppCtx; targets: NonNullable<Step['shunting']> };

function instructions(
  order: ShuntingOrder | null,
  targets: Props['targets'],
  picking: boolean,
  paused: boolean,
) {
  if (order?.status === 'running')
    return paused
      ? 'Starten Sie oben die Uhr. Im Inspektor zeigt die Auftragsliste den aktuellen Schritt.'
      : 'In der Auftragsliste sehen Sie den aktuellen Schritt und mögliche Wartegründe.';
  if (picking)
    return `Klicken Sie zuerst auf „${targets[0].label}“, dann auf „${targets[1].label}“. Die Ziele erscheinen in der Liste. Mit „Auftrag übernehmen“ speichern Sie die Reihenfolge.`;
  if (order?.status === 'ready')
    return 'Prüfen Sie die Reihenfolge. Erst „Auftrag starten“ setzt die Lok in Bewegung. Unter „Bearbeiten“ können Sie die Ziele vorher korrigieren.';
  if (order?.status === 'paused')
    return 'Der Rangierauftrag wurde angehalten. Unter „Fortsetzen“ beginnt die Lok den offenen Schritt erneut. Mit „Bearbeiten“ können Sie die Ziele korrigieren.';
  return 'Öffnen Sie „Rangierauftrag“ im Lokinspektor. Falls dort ein alter Auftrag steht, wählen Sie „Neuer Auftrag“ und danach „Auf der Karte wählen“.';
}

function FocusTargets({ ctx, targets }: Props) {
  const focus = (goal: Props['targets'][number]) => {
    const edge = ctx.state.network.edges[goal.edgeId];
    ctx.controls.current?.focus(sample(edge.geometry, goal.distance), 9);
  };
  return (
    <div className="lesson-actions">
      {targets.map((goal) => (
        <button
          key={goal.edgeId}
          type="button"
          className="secondary compact"
          onClick={() => focus(goal)}
        >
          {goal.label} zeigen
        </button>
      ))}
    </div>
  );
}

export function ShuntingLesson({ ctx, targets }: Props) {
  const selected = ctx.sel.vehicle?.id === lessonEngine(ctx.state);
  const order = shuntingOrder(ctx.state, lessonEngine(ctx.state));
  const picking = ctx.ui.nav.mode === 'pick';
  useEffect(() => {
    if (selected)
      document
        .querySelector('[data-guide="shunting-summary"]')
        ?.scrollIntoView?.({ block: 'nearest' });
  }, [selected]);
  return (
    <div className="tutorial-shunting">
      <p className="lesson-control">
        {selected
          ? instructions(order, targets, picking, ctx.state.paused)
          : `Wählen Sie die ${lessonModel(ctx.state)} aus.`}
      </p>
      <ShuntingActions
        ctx={ctx}
        targets={targets}
        selected={selected}
        running={order?.status === 'running'}
      />
    </div>
  );
}

function ShuntingActions({
  ctx,
  targets,
  selected,
  running,
}: Props & { selected: boolean; running: boolean }) {
  if (selected && !running) return <FocusTargets ctx={ctx} targets={targets} />;
  const action = selected
    ? () => ctx.controls.current?.follow(lessonEngine(ctx.state))
    : () => showVehicle(ctx, lessonEngine(ctx.state));
  return (
    <button type="button" className="secondary compact" onClick={action}>
      {selected ? 'Lok folgen' : 'Zur ' + lessonModel(ctx.state)}
    </button>
  );
}

export function ShuntingTargets({ ctx, targets }: Props) {
  if (ctx.ui.nav.mode !== 'pick') return null;
  return targets.map((goal, i) => (
    <MapMarker
      key={goal.edgeId}
      ctx={ctx}
      map={goal}
      label={`${i + 1}. ${goal.label}`}
    />
  ));
}
