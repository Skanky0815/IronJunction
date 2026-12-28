import { useState } from 'react';

export function AmountInput(props: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  const { label, value, onChange } = props;
  const [text, setText] = useState(String(value));
  const [seen, setSeen] = useState(value);
  if (value !== seen) {
    setSeen(value);
    if (Number(text) !== value) setText(String(value));
  }
  return (
    <input
      type="number"
      min={0}
      max={100000}
      step="any"
      aria-label={label}
      value={text}
      onChange={(e) => {
        setText(e.target.value);
        const next = e.target.valueAsNumber;
        if (Number.isFinite(next) && next >= 0) onChange(next);
      }}
      onBlur={() => setText(String(value))}
    />
  );
}
