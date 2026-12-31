import { sortSignalLevers } from '../../signal/signal-lever-order';
import { useState } from 'react';
import { Map as MapIcon } from 'lucide-react';
import type {
  GameState,
  Interlocking,
  Network,
  Signal,
  Switch,
} from '../../../shared/types';
import { switchNumber, switchPosition } from '../../../shared/switch-labels';
import { signalDesignation } from '../../../shared/signal-labels';
import { useShortcut } from '../../keyboard/useShortcut';
import { sheets, type Position, type Sheet } from './sheets';
import { gapPattern } from './gaps';
import { underpasses } from '../../../simulation/underpasses';
import './plan.css';

type Props = Pick<GameState, 'network' | 'switchDefaults'> & {
  box: Interlocking;
};
const gap = 46;

function layout(sheet: Sheet, network: Network) {
  const nodes: Record<string, Position> = {};
  sheet.rows.forEach((row, i) => {
    for (const [id, x] of Object.entries(row)) nodes[id] = [x, i];
  });
  const lines = Object.values(network.edges).flatMap(({ from, to, id }) => {
    if (!nodes[from] || !nodes[to]) return [];
    const path = [nodes[from], ...(sheet.bends?.[id] ?? []), nodes[to]];
    const xy = path.map(([x, row]): Position => [x, row * gap]);
    return [{ id, path, xy, points: xy.map((p) => p.join(',')).join(' ') }];
  });
  return { nodes, lines };
}

function span(path: Position[]) {
  let a = path[0];
  let b = path.at(-1)!;
  let length = 0;
  path.slice(1).forEach((end, i) => {
    const start = path[i];
    const dx = Math.abs(start[0] - end[0]);
    if (start[1] !== end[1] || dx <= length) return;
    length = dx;
    a = start;
    b = end;
  });
  return { x: (a[0] + b[0]) / 2, y: ((a[1] + b[1]) * gap) / 2, length };
}

function marks(
  network: Network,
  signals: Signal[],
  path: Position[],
  sheet: Sheet,
) {
  const { x, y, length } = span(path);
  const sign = Math.sign(path.at(-1)![0] - path[0][0]) || 1;
  return ([-1, 1] as const).map((dir) => {
    const group = signals.filter((s) => s.position.direction * sign === dir);
    if (!group.length) return null;
    const label = sortSignalLevers(network, group)
      .map((s) => signalDesignation(network, s))
      .join(' · ');
    const main = group.some((s) => s.kind === 'semaphore');
    const offset = Math.max(0, length / 2 - (group.length > 1 ? 68 : 54));
    const sx = sheet.signals?.[group[0].id] ?? x + offset * dir;
    return (
      <SignalMark key={dir} x={sx} y={y} dir={dir} main={main} label={label} />
    );
  });
}

type Mark = { x: number; y: number; dir: number; main: boolean; label: string };

function SignalMark({ x, y, dir, main, label }: Mark) {
  const shift = (label.length * 4 + 8) * dir;
  return (
    <g transform={`translate(${x} ${y + dir * 15})`}>
      <g
        transform={`translate(${shift} 0) scale(${dir} 1)`}
        fill="currentColor"
      >
        <path d="M-9 -1H5V-5L12 0 5 5V1H-9Z" />
        {main ? (
          <circle cx="-10" r="4" />
        ) : (
          <rect x="-14" y="-4" width="8" height="8" />
        )}
      </g>
      <text x={-dir * 16} y="5">
        {label}
      </text>
    </g>
  );
}

function drawing(props: Props, sheet: Sheet) {
  const { network, box } = props;
  const { nodes, lines } = layout(sheet, network);
  const signals = network.signals.filter(
    (s) => s.interlockingId === box.id && s.kind !== 'distant',
  );
  const switches = network.switches.filter((s) => box.switchIds.includes(s.id));
  const local = new Set(switches.flatMap((s) => [s.stem, ...s.branches]));
  for (const s of signals) local.add(s.position.edgeId);
  return (
    <>
      {platforms(sheet)}
      {tracks(lines, local, network)}
      {annotations(sheet, nodes, lines)}
      {lines.map(({ id, path }) => {
        const onTrack = signals.filter((s) => s.position.edgeId === id);
        return <g key={id}>{marks(network, onTrack, path, sheet)}</g>;
      })}
      {switches.map((sw) => turnout(props, sw, { nodes, lines }))}
    </>
  );
}

function tracks(lines: Layout['lines'], local: Set<string>, network: Network) {
  const all = network.interlockings.length === 1;
  const passes = underpasses(network);
  return lines.map((line) => (
    <polyline
      key={line.id}
      data-edge={line.id}
      points={line.points}
      strokeDasharray={gapPattern(line, lines, passes)}
      fill="none"
      strokeWidth="2.6"
      stroke={
        local.has(line.id) || all ? 'currentColor' : 'var(--plan-context)'
      }
    />
  ));
}

function platforms(sheet: Sheet) {
  return sheet.platforms?.map(([x, row]) => (
    <rect
      key={row}
      x={x - 55}
      y={row * gap - 5}
      width="110"
      height="10"
      fill="var(--plan-platform)"
      stroke="var(--plan-edge)"
    />
  ));
}

type Layout = ReturnType<typeof layout>;

function branchScale(dx: number, dy: number) {
  const length = Math.hypot(dx, dy);
  const shallow = Math.abs(dx) > 1.6 * Math.abs(dy);
  const distance = dy === 0 ? 30 : shallow ? 39 : 22;
  return Math.min(0.42, distance / length);
}

function turnout(props: Props, sw: Switch, { nodes, lines }: Layout) {
  const [x, row] = nodes[sw.nodeId];
  const number = switchNumber(props.network, sw.id);
  return (
    <g key={sw.id} aria-label={`Weiche ${number}`}>
      <circle cx={x} cy={row * gap} r="4" />
      <text x={x} y={row * gap - 9}>
        {number}
      </text>
      {sw.branches.map((id) =>
        branchMark(props, sw, id, lines, nodes[sw.nodeId]),
      )}
    </g>
  );
}

function branchMark(
  props: Props,
  sw: Switch,
  id: string,
  lines: Layout['lines'],
  [x, row]: Position,
) {
  const path = lines.find((line) => line.id === id)?.path;
  if (!path) return null;
  const forward = props.network.edges[id].from === sw.nodeId;
  const [toX, toRow] = forward ? path[1] : path[path.length - 2];
  const dx = toX - x;
  const dy = (toRow - row) * gap;
  const scale = branchScale(dx, dy);
  return (
    <g
      key={id}
      transform={`translate(${x + dx * scale} ${row * gap + dy * scale})`}
    >
      <circle r="8" fill="var(--plan-paper)" stroke="currentColor" />
      <text className="plan-position" y="6">
        {switchPosition(props, sw.id, id)}
      </text>
    </g>
  );
}

function ends(sheet: Sheet, nodes: Layout['nodes']) {
  return Object.entries(sheet.ends).map(([id, name]) => {
    const [x, row] = nodes[id];
    return (
      <text
        key={id}
        x={x}
        y={row * gap + 5}
        textAnchor={x < 100 ? 'start' : 'end'}
      >
        {name}
      </text>
    );
  });
}

function annotations(
  sheet: Sheet,
  nodes: Record<string, Position>,
  lines: Layout['lines'],
) {
  return (
    <>
      {ends(sheet, nodes)}
      {lines.map(({ id, path }) => {
        const name = sheet.tracks[id];
        if (!name) return null;
        const { x, y } = span(path);
        return (
          <text key={id} x={x} y={y + 5}>
            {/^\d+$/.test(name) ? 'Gl ' : ''}
            {name}
          </text>
        );
      })}
    </>
  );
}

export function StaticPlan(props: Props) {
  const { box } = props;
  const sheet = sheets[box.id];
  const [ink] = useState(() => drawing(props, sheet));
  const width = sheet.width ?? 1000;
  const height = (sheet.rows.length - 1) * gap + 108;
  return (
    <svg
      role="img"
      aria-label={`Gleisplan ${box.name}`}
      className="box-track-plan"
      viewBox={`0 -70 ${width} ${height}`}
    >
      <text x={width / 2} y="-44" className="plan-title">
        {box.name} · {box.id}
      </text>
      {ink}
    </svg>
  );
}

export function TrackPlan(props: Props) {
  const [open, toggle] = useState(false);
  const shortcut = useShortcut('track-plan', 'Gleisplan');
  if (!sheets[props.box.id]) return null;
  return (
    <>
      <button
        {...shortcut.props}
        className="icon-button secondary compact"
        title={shortcut.title}
        aria-label="Gleisplan"
        aria-pressed={open}
        onClick={() => toggle(!open)}
      >
        <MapIcon size={15} />
      </button>
      {open && <StaticPlan key={props.box.id} {...props} />}
    </>
  );
}
