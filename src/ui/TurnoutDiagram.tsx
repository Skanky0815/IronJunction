import type { Switch } from '../shared/types';

function TurnoutLabels({ id, branchY }: { id: string; branchY: number }) {
  return (
    <g fill="#63745e" fontSize="10">
      <text x="109" y="34">
        +
      </text>
      <text x="109" y={branchY + 3}>
        −
      </text>
      <text x="39" y="60">
        {id}
      </text>
    </g>
  );
}

function TurnoutPivot({ tone }: { tone: string }) {
  return (
    <circle
      cx="47"
      cy="31"
      r="5"
      fill="#f7f5e9"
      stroke={tone}
      strokeWidth="2"
    />
  );
}

function TurnoutTracks({
  straight,
  branch,
  reversed,
  tone,
}: {
  straight: string;
  branch: string;
  reversed: boolean;
  tone: string;
}) {
  return (
    <>
      <path
        d={`${straight} ${branch}`}
        fill="none"
        stroke="#bfc6b2"
        strokeWidth="3"
      />
      <path
        d={reversed ? branch : straight}
        fill="none"
        stroke={tone}
        strokeWidth="3"
      />
      <TurnoutPivot tone={tone} />
    </>
  );
}

type TurnoutProps = { sw: Switch; side: 1 | -1; locked: boolean };

export function TurnoutDiagram({ sw, side, locked }: TurnoutProps) {
  const reversed = sw.active === sw.branches[1];
  const branchY = side === -1 ? 12 : 49;
  const straight = 'M8 31H108';
  const branch = `M8 31H47L87 ${branchY}H108`;
  const tone = locked ? '#bc9251' : '#5f8065';
  return (
    <svg
      viewBox="0 0 120 62"
      role="img"
      data-position={reversed ? '−' : '+'}
      aria-label={`${sw.id}: ${reversed ? '− Abzweig' : '+ gerader Strang'}`}
    >
      <TurnoutTracks
        straight={straight}
        branch={branch}
        reversed={reversed}
        tone={tone}
      />
      <TurnoutLabels id={sw.id} branchY={branchY} />
    </svg>
  );
}
