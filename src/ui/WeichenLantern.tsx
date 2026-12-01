type LanternProps = { reversed: boolean; side: 1 | -1 };

function LanternSymbol({ reversed, side }: LanternProps) {
  if (!reversed)
    return <rect x="53" y="26" width="14" height="32" fill="#f6f0dc" />;
  return (
    <g transform={side === 1 ? '' : 'translate(120 0) scale(-1 1)'}>
      <path
        d="M46 51L73 31M58 31H73V46"
        stroke="#f6f0dc"
        strokeWidth="6"
        strokeLinejoin="round"
        fill="none"
      />
    </g>
  );
}

function LanternBody() {
  return (
    <rect
      x="36"
      y="17"
      width="48"
      height="50"
      rx="4"
      fill="#344a3a"
      stroke="#78846a"
      strokeWidth="2"
    />
  );
}

export function WeichenLantern({ reversed, side }: LanternProps) {
  return (
    <svg
      className="lantern-preview"
      viewBox="0 0 120 105"
      role="img"
      aria-label={
        reversed
          ? 'Weichenlaterne: Signal 13 · Abzweig'
          : 'Weichenlaterne: Signal 12 · gerader Strang'
      }
    >
      <path d="M58 90V65" stroke="#647660" strokeWidth="6" />
      <path d="M43 91H77" stroke="#88937a" strokeWidth="3" />
      <LanternBody />
      <LanternSymbol reversed={reversed} side={side} />
      <path d="M84 18L96 24V61L84 67" fill="#273e30" />
      <circle cx="90" cy="43" r="4" fill="#f6f0dc" />
    </svg>
  );
}
