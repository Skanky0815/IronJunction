import type { KeyboardEvent } from 'react';
import './variant-buttons.css';

type Props = {
  labels: string[];
  value: number;
  onChange: (value: number) => void;
  label?: string;
  className?: string;
};

function navigate(event: KeyboardEvent<HTMLDivElement>, props: Props) {
  const { labels, value, onChange } = props;
  const keys: Record<string, number> = {
    ArrowRight: (value + 1) % labels.length,
    ArrowDown: (value + 1) % labels.length,
    ArrowLeft: (value + labels.length - 1) % labels.length,
    ArrowUp: (value + labels.length - 1) % labels.length,
    Home: 0,
    End: labels.length - 1,
  };
  const next = keys[event.key];
  if (next === undefined) return;
  event.preventDefault();
  onChange(next);
  event.currentTarget.querySelectorAll('button')[next]?.focus();
}

export function VariantButtons(props: Props) {
  const { labels, value, onChange, label = 'Variante', className = '' } = props;
  return (
    <div
      className={`vehicle-variants segmented ${className}`}
      role="radiogroup"
      aria-label={label}
      onKeyDown={(event) => navigate(event, props)}
    >
      {labels.map((text, i) => (
        <button
          key={text}
          type="button"
          role="radio"
          aria-checked={value === i}
          tabIndex={value === i ? 0 : -1}
          onClick={() => onChange(i)}
        >
          {text}
        </button>
      ))}
    </div>
  );
}
