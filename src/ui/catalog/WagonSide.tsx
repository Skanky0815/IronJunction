import { Children, type ReactNode } from 'react';
import type { WagonClass } from '../../simulation/wagon-classes';

const SCALE = 10;
const RAIL = 46;
const DECK = 34;

type Side = { c: WagonClass; w: number; cab: boolean };

function wheels({ c, w }: Side) {
  const positions =
    c.axles === 6 && c.bogieBase && c.axleBase
      ? [-1, 1].flatMap((s) =>
          [-1, 0, 1].map(
            (a) => 0.5 + (s * c.bogieBase! + a * c.axleBase!) / (2 * c.length),
          ),
        )
      : c.axles === 4
        ? [0.14, 0.24, 0.76, 0.86]
        : c.axles === 3
          ? [0.2, 0.5, 0.8]
          : [0.27, 0.73];
  return positions.map((p) => (
    <circle key={p} cx={10 + w * p} cy={RAIL - 5} r={4.6} fill="#2b2a26" />
  ));
}

function frame({ w }: Side) {
  return (
    <>
      <rect x={10} y={DECK} width={w} height={4} fill="#2f2b26" />
      <rect x={4} y={DECK + 0.5} width={6} height={3} fill="#4a4740" />
      <rect x={10 + w} y={DECK + 0.5} width={6} height={3} fill="#4a4740" />
    </>
  );
}

function box(s: Side, top: number, fill: string, roof?: string) {
  const x = s.cab ? 22 : 12,
    width = s.w - (s.cab ? 14 : 4);
  return (
    <>
      <rect x={x} y={top} width={width} height={DECK - top} fill={fill} />
      {roof && (
        <path
          d={`M${x - 1} ${top} Q${x + width / 2} ${top - 6} ${x + width + 1} ${top}Z`}
          fill={roof}
        />
      )}
    </>
  );
}

function slats(s: Side, top: number, color: string) {
  const lines: ReactNode[] = [];
  for (let y = top + 4; y < DECK - 1; y += 4)
    lines.push(
      <line
        key={y}
        x1={s.cab ? 22 : 12}
        x2={s.w + 8}
        y1={y}
        y2={y}
        stroke={color}
        strokeWidth={1.2}
      />,
    );
  return lines;
}

function posts(s: Side, top: number, color: string) {
  const out: ReactNode[] = [];
  const start = s.cab ? 24 : 14,
    step = (s.w - (start - 10) - 4) / 5;
  for (let i = 0; i <= 5; i++)
    out.push(
      <rect
        key={i}
        x={start + i * step - 1}
        y={top}
        width={2}
        height={DECK - top}
        fill={color}
      />,
    );
  return out;
}

function tank(s: Side) {
  const x = 14,
    width = s.w - 8;
  return (
    <>
      <rect x={x} y={16} width={width} height={18} rx={9} fill="#3d3e3a" />
      <rect x={10 + s.w / 2 - 4} y={11} width={8} height={6} fill="#4b4c47" />
    </>
  );
}

function windows(s: Side, top: number, color: string) {
  const out: ReactNode[] = [];
  const start = s.cab ? 26 : 16;
  for (let x = start; x < s.w + 2; x += 11)
    out.push(
      <rect key={x} x={x} y={top + 4} width={6} height={7} fill={color} />,
    );
  return out;
}

function bolster(s: Side) {
  return [0.25, 0.75].map((p) => (
    <rect
      key={p}
      x={10 + s.w * p - 4}
      y={DECK - 6}
      width={8}
      height={6}
      fill="#5a4632"
    />
  ));
}

const bodies: Record<WagonClass['shape'], (s: Side) => ReactNode> = {
  covered: (s) => box(s, 10, '#6f4a34', '#5e6353'),
  slatted: (s) => [box(s, 10, '#7a5a3e', '#5e6353'), slats(s, 10, '#2e241b')],
  lidded: (s) => [box(s, 12, '#6b5a48', '#6b6b63')],
  refrigerated: (s) => box(s, 10, '#e2ddcc', '#b2ad9b'),
  open: (s) => [box(s, 24, '#7d5d3d'), posts(s, 24, '#3d2c20')],
  'high-open': (s) => [box(s, 18, '#6b4631'), posts(s, 18, '#3d2c20')],
  hopper: (s) => [box(s, 18, '#5b4634'), posts(s, 18, '#2f261d')],
  stake: (s) => [box(s, 31, '#86694a'), posts(s, 16, '#2b2219')],
  flat: (s) => box(s, 31, '#86694a'),
  bolster,
  tank,
  van: (s) => [box(s, 10, '#55594d', '#3f4339'), windows(s, 10, '#c3cbb1')],
  mail: (s) => [box(s, 10, '#3d4c5e', '#5d6355'), windows(s, 10, '#c3cbb1')],
  compartment: (s) => [
    box(s, 8, '#304d38', '#82877a'),
    windows(s, 8, '#c3cbb1'),
  ],
  corridor: (s) => [box(s, 8, '#304d38', '#7c8174'), windows(s, 8, '#c3cbb1')],
};

function brakeCab() {
  return (
    <>
      <rect x={11} y={4} width={10} height={DECK - 4} fill="#5a4632" />
      <path d="M9.5 4 Q16 0 22.5 4Z" fill="#4a463e" />
      <rect x={13} y={8} width={6} height={6} fill="#c3cbb1" />
    </>
  );
}

export function WagonSide({ c, cab }: { c: WagonClass; cab: boolean }) {
  const w = c.length * SCALE;
  const side = { c, w, cab };
  return (
    <svg
      className="vehicle-side-image wagon-side"
      viewBox={`0 0 ${w + 20} ${RAIL + 2}`}
      role="img"
      aria-label={`Seitenansicht: ${c.mark}${cab ? ' mit Bremserhaus' : ''}`}
    >
      <line x1={0} x2={w + 20} y1={RAIL} y2={RAIL} stroke="#77736a" />
      {frame(side)}
      {Children.toArray(bodies[c.shape](side))}
      {cab && brakeCab()}
      {wheels(side)}
    </svg>
  );
}
