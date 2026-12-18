import { Minus, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';

type Props = {
  label: string;
  metres: number;
  onCommit: (mm: number) => void;
  onNudge?: (sign: number, free: boolean) => void;
  disabled?: boolean;
};

export function MmField({ label, metres, onCommit, onNudge, disabled }: Props) {
  const shown = String(Math.round(metres * 1000));
  const [text, setText] = useState(shown);
  useEffect(() => setText(shown), [shown]);
  const commit = () => {
    const value = Math.round(Number(text.replace(',', '.')));
    if (Number.isFinite(value) && String(value) !== shown) onCommit(value);
    else setText(shown);
  };
  return (
    <div className="mm-field">
      <label>
        <span>{label}</span>
        <input
          type="number"
          step={1}
          inputMode="numeric"
          value={text}
          disabled={disabled}
          onChange={(e) => setText(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => e.key === 'Enter' && commit()}
        />
        <small>mm</small>
      </label>
      {onNudge && !disabled && <Nudge label={label} onNudge={onNudge} />}
    </div>
  );
}

function Nudge({
  label,
  onNudge,
}: {
  label: string;
  onNudge: NonNullable<Props['onNudge']>;
}) {
  return (
    <span className="nudge">
      <button
        type="button"
        className="icon"
        aria-label={`${label} verringern`}
        title="Alt: 1 mm"
        onClick={(e) => onNudge(-1, e.altKey)}
      >
        <Minus size={12} aria-hidden="true" />
      </button>
      <button
        type="button"
        className="icon"
        aria-label={`${label} erhöhen`}
        title="Alt: 1 mm"
        onClick={(e) => onNudge(1, e.altKey)}
      >
        <Plus size={12} aria-hidden="true" />
      </button>
    </span>
  );
}
