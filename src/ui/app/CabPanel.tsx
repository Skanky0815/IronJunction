import { CabLimit } from './CabLimit';
import { cabStartReason } from '../../simulation/cab-start';
import { CONDENSATE } from '../../simulation/locomotive-damage';
import { CabRadio, CabReply } from './CabRadio';
import type { CabLook } from '../../rendering/world-view-types';
import { couplerPoints } from '../../simulation/couplers';
import { useCabKeys } from './cab-keys';
import { CabWhistle } from './CabWhistle';
import { CabCamera } from './CabCamera';
import { cylinderBar, type RegisteredCab } from '../../shared/cab-profile';
import { useEffect, useState } from 'react';
import type { Consist } from '../../shared/types';
import type { CabAction } from '../../shared/protocol';
import type { AppCtx } from './derive';
import './cab.css';

type Props = {
  profile: RegisteredCab;
  ctx: AppCtx;
  c: Consist;
  look: CabLook | null;
  setLook: (a: CabLook | null) => void;
};
type Send = (action: CabAction) => void;
function useCabReset(id: string, command: AppCtx['command']) {
  useEffect(() => {
    const reset = () =>
      command({ type: 'cab', locomotiveId: id, action: { kind: 'reset' } });
    const hide = () => {
      if (document.hidden) reset();
    };
    document.addEventListener('visibilitychange', hide);
    window.addEventListener('blur', reset);
    return () => {
      document.removeEventListener('visibilitychange', hide);
      window.removeEventListener('blur', reset);
    };
  }, [id, command]);
}
function Ticks() {
  return (
    <>
      {Array.from({ length: 11 }, (_, i) => (
        <path
          key={i}
          d="M50 6V13"
          transform={`rotate(${i * 18 - 90} 50 50)`}
          stroke="currentColor"
          strokeWidth={i % 5 ? 1 : 3}
        />
      ))}
    </>
  );
}
function Dial({ value, max }: { value: number; max: number }) {
  return (
    <svg viewBox="0 0 100 62" aria-hidden="true">
      <Ticks />
      <path
        d="M50 50V15"
        stroke="#b53a23"
        strokeWidth="3"
        transform={`rotate(${Math.min(value / max, 1) * 180 - 90} 50 50)`}
      />
      <circle cx="50" cy="50" r="4" fill="currentColor" />
      <text x="45" y="27">
        {max / 2}
      </text>
      <text x="5" y="61">
        0
      </text>
      <text x="80" y="61">
        {max}
      </text>
    </svg>
  );
}
function Gauge({
  value,
  max,
  label,
  unit = 'bar',
}: {
  value: number;
  max: number;
  label: string;
  unit?: string;
}) {
  return (
    <div
      className="cab-gauge"
      role="meter"
      aria-label={label}
      aria-valuenow={Number(value.toFixed(1))}
      aria-valuemin={0}
      aria-valuemax={max}
    >
      <Dial value={value} max={max} />
      <span>{label}</span>
      <b>
        {value.toFixed(1).replace('.', ',')} {unit}
      </b>
    </div>
  );
}
function Instruments({ c, profile }: Pick<Props, 'c' | 'profile'>) {
  const cab = c.cab!;
  const { boilerBar, speedKmh, brakeBar } = profile.gauges;
  return (
    <div className="cab-instruments">
      <Gauge value={cab.boilerBar} max={boilerBar} label="Kessel" />
      <Gauge value={c.speed * 3.6} max={speedKmh} label="Tempo" unit="km/h" />
      <Gauge value={cab.pipeBar} max={profile.gauges.pipeBar} label="Leitung" />
      <Gauge value={cylinderBar(cab)} max={brakeBar} label="Bremszyl." />
    </div>
  );
}
function Drains({
  cab,
  send,
}: {
  cab: NonNullable<Consist['cab']>;
  send: Send;
}) {
  const open = cab.drainsOpen;
  const wet = (cab.condensate ?? 0) >= CONDENSATE.limit;
  return (
    <button aria-pressed={open} onClick={() => send({ kind: 'drains' })}>
      C · Zylinderhähne {open ? 'offen' : 'zu'}
      {wet && ' · Wasser im Zylinder'}
    </button>
  );
}
type LeverProps = {
  name: string;
  keys: string;
  labels: string[];
  active: number;
  reading?: string;
  percent?: number;
  disabled: boolean;
  onChange: (i: number) => void;
};
function LeverTravel({
  active,
  labels,
  percent,
  name,
  disabled,
  onChange,
  reading,
}: LeverProps) {
  return percent !== undefined ? (
    <input
      type="range"
      min={0}
      max={100}
      aria-label={name}
      disabled={disabled}
      value={percent}
      onPointerUp={(e) => e.currentTarget.blur()}
      onChange={(e) => onChange(e.currentTarget.valueAsNumber)}
    />
  ) : reading ? (
    <i
      aria-hidden="true"
      style={{ left: 12 + (76 * active) / (labels.length - 1) + '%' }}
    />
  ) : null;
}
function Lever(props: LeverProps) {
  const { name, labels, active, disabled, onChange, keys } = props;
  return (
    <div role="group" aria-label={name} data-lever={name}>
      <strong>
        {name} <small>{keys}</small> {props.reading}
      </strong>
      <div>
        <LeverTravel {...props} />
        {labels.map((label, i) => (
          <button
            key={label}
            disabled={disabled}
            aria-pressed={i === active}
            onClick={() => onChange(props.percent === undefined ? i : i * 50)}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
type CabLeverProps = Pick<Props, 'c' | 'profile'> & { send: Send };
function Direction({ c, send, profile: { cutoff } }: CabLeverProps) {
  const cab = c.cab!;
  return (
    <Lever
      name="Richtung"
      keys="W/S"
      labels={['+' + cutoff, '0', '−' + cutoff]}
      reading={cab.direction > 0 ? '+' + cab.direction : String(cab.direction)}
      active={1 - cab.direction / cutoff}
      disabled={!!c.uncoupling}
      onChange={(i) => send({ kind: 'direction', value: (1 - i) * cutoff })}
    />
  );
}
const regulator = [0, 33, 67, 100];
function regulatorPosition(value: number) {
  const index = regulator.indexOf(value);
  return index < 0 ? value * 0.03 : index;
}
function Levers({ c, send, profile }: CabLeverProps) {
  const cab = c.cab!;
  return (
    <>
      <Direction profile={profile} c={c} send={send} />
      <Lever
        name="Regler"
        keys="A/D"
        labels={['Zu', '⅓', '⅔', 'Auf']}
        reading={cab.throttle + '%'}
        active={regulatorPosition(cab.throttle)}
        disabled={!cab.direction || !!c.uncoupling}
        onChange={(i) => send({ kind: 'throttle', value: regulator[i] })}
      />
      <Brake c={c} send={send} kind="brake" />
      <Brake c={c} send={send} kind="locoBrake" />
    </>
  );
}
function Brake({
  c,
  send,
  kind,
}: {
  c: Consist;
  send: Send;
  kind: 'brake' | 'locoBrake';
}) {
  const train = kind === 'brake';
  return (
    <Lever
      name={train ? 'Zugbremse' : 'Lokbremse'}
      keys={train ? 'Ö/Ä' : 'Ü/+'}
      labels={['Lösen', 'Bremsen', 'Fest']}
      active={c.cab![kind] / 50}
      percent={c.cab![kind]}
      reading={c.cab![kind] + '%'}
      disabled={!!c.uncoupling}
      onChange={(i) => send({ kind, value: i })}
    />
  );
}
function chooseRoute({ ctx, c, setLook }: Props) {
  setLook(null);
  ctx.ui.select({ kind: 'vehicle', id: c.cab!.locomotiveId });
  ctx.ui.nav.setMode('route');
}
function Couple({ ctx, c }: Props) {
  if (
    c.target !== null ||
    (c.uncoupling && !c.uncoupling.split) ||
    ctx.state.consists.length < 2
  )
    return null;
  const joint = couplerPoints(ctx.state).find(
    (p) => p.command.type === 'couple' && p.command.consistId === c.id,
  );
  return joint ? (
    <button onClick={() => ctx.command(joint.command)}>Ankuppeln</button>
  ) : null;
}
function WorkStatus({ ctx, c }: Props) {
  return (
    <span role="status">
      {c.status}
      {ctx.state.paused ? ' · Pause' : ''}
    </span>
  );
}
function RouteControl(props: Props & { send: Send }) {
  const { c, send } = props;
  if (c.uncoupling) return <WorkStatus {...props} />;
  if (c.cab!.request)
    return c.target === null ? null : (
      <span>{(c.target - c.head).toFixed(1).replace('.', ',')} m</span>
    );
  if (c.cab!.rolling && c.speed > 0) return <span>Ohne Ziel</span>;
  const remaining =
    c.target === null ? null : (c.target - c.head).toFixed(1).replace('.', ',');
  return (
    <>
      <button
        disabled={!c.cab!.direction || !!c.speed}
        onClick={() =>
          remaining === null ? chooseRoute(props) : send({ kind: 'clearRoute' })
        }
      >
        {remaining === null ? 'Fahrweg' : 'Weg lösen'}
      </button>
      <span>
        {remaining === null
          ? c.cab!.direction
            ? 'Ohne Ziel'
            : 'Richtung wählen'
          : `${remaining} m`}
      </span>
    </>
  );
}
function GiveBack({ c, setLook, send, ctx }: Props & { send: Send }) {
  return (
    <button
      disabled={!!c.speed || !!c.uncoupling}
      onClick={() => {
        setLook(null);
        ctx.ui.nav.setMode('select');
        send({ kind: 'return' });
      }}
    >
      Lok zurückgeben
    </button>
  );
}
type PanelOptions = { props: Props; send: Send; expanded: boolean };
function PanelControls({ props, send, expanded }: PanelOptions) {
  const { c, look } = props;
  if (!look || expanded)
    return (
      <div className="cab-controls">
        <Instruments profile={props.profile} c={c} />
        <Levers profile={props.profile} c={c} send={send} />
      </div>
    );
  const cab = c.cab!;
  return (
    <div className="cab-readings">
      <b>{(c.speed * 3.6).toFixed(1).replace('.', ',')} km/h</b>
      <span>
        W/S · Steuerung {cab.direction > 0 ? '+' : ''}
        {cab.direction}
      </span>
      <span>A/D · Regler {cab.throttle}%</span>
      <span>Ö/Ä · Zugbremse {cab.brake}%</span>
      <span>Ü/+ · Lokbremse {cab.locoBrake}%</span>
    </div>
  );
}
export function CabPanel(props: Props) {
  const [expanded, expand] = useState(false);
  const { ctx, c } = props,
    locomotiveId = c.cab!.locomotiveId;
  const send: Send = (action) =>
    ctx.command({ type: 'cab', locomotiveId, action });
  const reason = cabStartReason(ctx.state, c);
  useCabReset(locomotiveId, ctx.command);
  useCabKeys({ ...props, send });
  return (
    <section
      className="cab-panel"
      aria-label={'Fahrpult ' + props.profile.label}
    >
      <CabReply c={c} />
      {reason && <output className="cab-reply">{reason}</output>}
      <Tools props={props} send={send} expanded={expanded} expand={expand} />
      <PanelControls props={props} send={send} expanded={expanded} />
    </section>
  );
}
function Tools({
  props,
  send,
  expanded,
  expand,
}: PanelOptions & { expand: (value: boolean) => void }) {
  const { c, ctx } = props;
  return (
    <div className="cab-tools">
      <b>{props.profile.label}</b>
      <CabCamera {...props} />
      <Drains cab={c.cab!} send={send} />
      <CabWhistle locoId={c.cab!.locomotiveId} />
      <CabRadio ctx={ctx} c={c} send={send} />
      {!c.cab!.request && <Couple {...props} />}
      <RouteControl {...props} send={send} />
      <CabLimit state={ctx.state} c={c} />
      {props.look && (
        <button aria-expanded={expanded} onClick={() => expand(!expanded)}>
          Fahrpult
        </button>
      )}
      <GiveBack {...props} send={send} />
    </div>
  );
}
