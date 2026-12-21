import { cabLayouts } from '../../rendering/cab-layout';
import type { RegisteredCab } from '../../shared/cab-profile';
import { pickCab, type Lever } from '../../rendering/cab-picking';
import type { Cab, Point } from '../../shared/types';
import type { AppCtx } from './derive';
import { useRef, useState, useEffect } from 'react';
import type { PointerEvent } from 'react';
import type { CabLook } from '../../rendering/world-view-types';

type Props = {
  profile: RegisteredCab;
  cab: Cab;
  command: AppCtx['command'];
  look: CabLook;
  setLook: (angle: CabLook) => void;
};
type Drag = { x: number; y: number; start: CabLook };

export function panCab(
  { x, y, start }: Drag,
  clientX: number,
  clientY: number,
) {
  const yaw = start.yaw + (clientX - x) * 0.006;
  const pitch = Math.max(
    -1.35,
    Math.min(1.45, start.pitch + (clientY - y) * 0.006),
  );
  return { ...start, yaw, pitch };
}

type Event = PointerEvent<HTMLDivElement>;
type Target = NonNullable<ReturnType<typeof pickCab>>;
type Move = (e: Event) => void;
const labels = {
  direction: 'Steuerung · Handrad drehen oder Nabe nach oben und unten ziehen',
  throttle: 'Regler · nach links öffnen, nach rechts schließen',
  brake: 'Zugbremse · nach links anlegen, nach rechts lösen',
  locoBrake: 'Lokbremse · nach links anlegen, nach rechts lösen',
};
function locked(cab: Cab) {
  return !!(cab.brake || cab.locoBrake || !cab.direction);
}
function hint(hover: Lever | undefined, { cab }: Props) {
  if (!hover) return 'Rechte Maustaste halten und ziehen zum Umschauen';
  if (hover === 'drains')
    return cab.drainsOpen
      ? 'Zylinderhähne schließen (C)'
      : 'Zylinderhähne öffnen (C)';
  if (hover === 'throttle' && locked(cab))
    return 'Regler · Richtung wählen und beide Bremsen lösen';
  return labels[hover];
}
function locate(e: Event, { look, cab, profile }: Props) {
  const rect = e.currentTarget.getBoundingClientRect();
  const p = { x: e.clientX - rect.left, y: e.clientY - rect.top };
  return {
    p,
    rect,
    target: pickCab(cabLayouts[profile.id], look, rect, cab, p),
  };
}
function movement(
  target: Target,
  p: Point,
  height: number,
  profile: RegisteredCab,
) {
  const scale = 640 / height;
  if (!('hub' in target)) return (q: Point) => (p.x - q.x) * scale * 1.35;
  const { hub, radius } = target;
  if (Math.hypot(p.x - hub.x, p.y - hub.y) < radius * 0.43)
    return (q: Point) => (p.y - q.y) * scale * 0.5;
  const angle = (q: Point) => Math.atan2(q.y - hub.y, q.x - hub.x);
  let last = angle(p),
    sum = 0;
  return (q: Point) => {
    const next = angle(q),
      d = next - last;
    last = next;
    sum += Math.atan2(Math.sin(d), Math.cos(d));
    return (sum * profile.cutoff) / target.travel;
  };
}
const clampDirection = (n: number, limit: number) =>
  Math.max(-limit, Math.min(limit, n));
function startLever(e: Event, props: Props): Move | null {
  const { p, rect, target } = locate(e, props);
  if (!target) return null;
  const { cab, command } = props;
  const { kind } = target;
  if (kind === 'drains') {
    command({ type: 'cab', locomotiveId: cab.locomotiveId, action: { kind } });
    return null;
  }
  if (kind === 'throttle' && locked(cab)) return null;
  const delta = movement(target, p, rect.height, props.profile),
    initial = cab[kind];
  let last = initial;
  return (event) => {
    const x = event.clientX - rect.left,
      y = event.clientY - rect.top;
    const next = Math.round(initial + delta({ x, y }));
    const value =
      kind === 'direction'
        ? clampDirection(next, props.profile.cutoff)
        : Math.max(0, Math.min(100, next));
    if (value === last) return;
    last = value;
    command({
      type: 'cab',
      locomotiveId: cab.locomotiveId,
      action: { kind, value },
    });
  };
}
function startPan(e: Event, { look, setLook }: Props): Move {
  const drag = { x: e.clientX, y: e.clientY, start: look };
  return (event) => setLook(panCab(drag, event.clientX, event.clientY));
}
function useDrags(props: Props) {
  const drag = useRef<Move | null>(null);
  const [hover, setHover] = useState<Lever>();
  const end = () => {
    drag.current = null;
    setHover(undefined);
  };
  useEffect(() => {
    window.addEventListener('blur', end);
    return () => window.removeEventListener('blur', end);
  }, []);
  function begin(e: Event) {
    if (!e.isPrimary || drag.current || ![0, 2].includes(e.button)) return;
    const move = e.button === 2 ? startPan(e, props) : startLever(e, props);
    if (!move) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = move;
  }
  function move(e: Event) {
    if (!e.isPrimary) return;
    if (!drag.current) return setHover(locate(e, props).target?.kind);
    if (!e.buttons) return end();
    drag.current(e);
  }
  return { hover, begin, move, end };
}
export function CabPan(props: Props) {
  const { hover, begin, move, end } = useDrags(props);
  return (
    <div
      className="cab-pan"
      data-side={props.look.side}
      data-yaw={props.look.yaw}
      data-control={hover}
      title={hint(hover, props)}
      onContextMenu={(e) => e.preventDefault()}
      onPointerDown={begin}
      onPointerMove={move}
      onPointerUp={end}
      onPointerCancel={end}
      onLostPointerCapture={end}
    />
  );
}
