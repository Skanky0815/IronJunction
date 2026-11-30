import type { Switch } from '../shared/types';

export function TurnoutDiagram({
  sw,
  side,
  locked,
}: {
  sw: Switch;
  side: 1 | -1;
  locked: boolean;
}) {
  const reversed = sw.active === sw.branches[1];
  const branchY = side === -1 ? 12 : 49;
  const straight = 'M8 31H108';
  const branch = `M8 31H47L87 ${branchY}H108`;
  return (
    <svg
      viewBox="0 0 120 62"
      role="img"
      data-position={reversed ? '−' : '+'}
      aria-label={`${sw.id}: ${reversed ? '− Abzweig' : '+ gerader Strang'}`}
    >
      <path
        d={`${straight} ${branch}`}
        fill="none"
        stroke="#bfc6b2"
        strokeWidth="3"
      />
      <path
        d={reversed ? branch : straight}
        fill="none"
        stroke={locked ? '#bc9251' : '#5f8065'}
        strokeWidth="3"
      />
      <circle
        cx="47"
        cy="31"
        r="5"
        fill="#f7f5e9"
        stroke={locked ? '#bc9251' : '#5f8065'}
        strokeWidth="2"
      />
      <g fill="#63745e" fontSize="10">
        <text x="109" y="34">
          +
        </text>
        <text x="109" y={branchY + 3}>
          −
        </text>
        <text x="39" y="60">
          {sw.id}
        </text>
      </g>
    </svg>
  );
}
