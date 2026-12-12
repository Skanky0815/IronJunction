import { switchLabel } from '../../shared/switch-labels';
import { ChevronRight, Crosshair, GitBranch } from 'lucide-react';
import type { Switch, TurnoutLayout } from '../../shared/types';
import { TRACK_GAUGE } from '../../simulation/trackwork';
import { switchLockReason } from '../../simulation/signalling';
import { WeichenLantern } from '../WeichenLantern';
import type { AppCtx } from './derive';
import { Spec } from './Spec';
import { useShortcut } from '../keyboard/useShortcut';

type Props = { ctx: AppCtx; sw: Switch };

function TurnoutSpecs({
  ctx,
  sw,
  turnout,
}: Props & { turnout: TurnoutLayout }) {
  const radius = ctx.state.network.edges[sw.branches[1]].geometry.minRadius;
  return (
    <dl className="specs">
      <Spec label="Abzweigradius (min.)">{radius?.toFixed(1)} m</Spec>
      <Spec label="Zungenlänge">{turnout.tongueLength} m</Spec>
      <Spec label="Herzstück ab Spitze">
        {turnout.frogDistances[0].toFixed(1)} m
      </Spec>
      <Spec label="Freimeldebereich">
        {turnout.clearance[sw.active].toFixed(1)} m
      </Spec>
      <Spec label="Spurweite">{TRACK_GAUGE.toFixed(3)} m</Spec>
    </dl>
  );
}

function TurnoutGeometry({ ctx, sw }: Props) {
  const { turnout } = ctx.sel;
  const focusKey = useShortcut('switch-focus', 'Weiche im Detail');
  if (!turnout) return null;
  return (
    <>
      <div className="section-title">WEICHENGEOMETRIE</div>
      <TurnoutSpecs ctx={ctx} sw={sw} turnout={turnout} />
      <button
        {...focusKey.props}
        title={focusKey.title}
        className="secondary full geometry-focus"
        onClick={() => ctx.controls.current?.focus(turnout.frog)}
      >
        <Crosshair size={15} />
        Weiche im Detail
      </button>
    </>
  );
}

function AllSwitches({ ctx, sw }: Props) {
  const { network } = ctx.state;
  return (
    <div className="switch-list">
      {network.switches.map((s) => (
        <button
          className={s.id === sw.id ? 'selected' : ''}
          key={s.id}
          onClick={() => ctx.ui.select({ kind: 'switch', id: s.id })}
        >
          <GitBranch size={15} />
          <b>{switchLabel(network, s.id)}</b>
          <span>{network.edges[s.active].name.split(' · ')[0]}</span>
          <ChevronRight size={14} />
        </button>
      ))}
    </div>
  );
}

function SwitchControl({ ctx, sw }: Props) {
  const reason = switchLockReason(ctx.state, sw.id);
  const shortcut = useShortcut('switch-throw', 'Weiche umstellen');
  return (
    <>
      <div className="switch-diagram">
        <WeichenLantern
          reversed={sw.active === sw.branches[1]}
          side={ctx.sel.turnout?.side ?? 1}
        />
        <span>{ctx.state.network.edges[sw.active].name}</span>
      </div>
      <button
        {...shortcut.props}
        title={shortcut.title}
        className="primary full"
        disabled={!!reason}
        onClick={() => ctx.command({ type: 'switch', switchId: sw.id })}
      >
        <GitBranch size={16} />
        Weiche umstellen
      </button>
      <p className="subtle">
        {reason ||
          'Weiche frei. Belegung und Fahrstraßen werden vor dem Umstellen geprüft.'}
      </p>
    </>
  );
}

export function SwitchPanel({ ctx, sw }: Props) {
  return (
    <div className="panel-content">
      <span className="type-pill">
        {sw.hand ? 'HANDWEICHE' : 'WEICHENINSPEKTOR'}
      </span>
      <h2>Weiche {switchLabel(ctx.state.network, sw.id)}</h2>
      <p className="panel-description">
        Stamm ↔ aktiver Zweig. Direkte Fahrten zwischen den Zweigen sind
        ausgeschlossen.
      </p>
      <SwitchControl ctx={ctx} sw={sw} />
      <TurnoutGeometry ctx={ctx} sw={sw} />
      <div className="section-title">ALLE WEICHEN</div>
      <AllSwitches ctx={ctx} sw={sw} />
    </div>
  );
}
