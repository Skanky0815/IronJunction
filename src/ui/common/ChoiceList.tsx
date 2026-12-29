import {
  useId,
  useState,
  type KeyboardEvent,
  type ReactNode,
  type RefCallback,
} from 'react';
import { ChevronDown } from 'lucide-react';
import '../transfers/transfer-fields.css';
import './choice-list.css';

export type Choice = { value: string; content: ReactNode };
type Props = {
  label: string;
  placeholder: string;
  choices: Choice[];
  value: string;
  onChange: (value: string) => void;
};

const reveal: RefCallback<HTMLElement> = (node) =>
  node?.scrollIntoView?.({ block: 'nearest' });

function movedIndex(key: string, active: number, last: number) {
  if (key === 'ArrowDown') return Math.min(last, active + 1);
  if (key === 'ArrowUp') return Math.max(0, active - 1);
  if (key === 'Home') return 0;
  if (key === 'End') return last;
  return null;
}

function useChoiceList({ choices, value, onChange }: Props) {
  const [active, setActive] = useState<number | null>(null);
  const last = choices.length - 1;
  const index = active === null ? null : Math.min(active, last);
  const open = () =>
    setActive(
      Math.max(
        0,
        choices.findIndex((c) => c.value === value),
      ),
    );
  const close = () => setActive(null);
  function pick(i: number) {
    onChange(choices[i].value);
    close();
  }
  function onKeyDown(e: KeyboardEvent) {
    if (e.key === 'Tab') return;
    const moved = movedIndex(e.key, index ?? 0, last);
    const confirm = e.key === 'Enter' || e.key === ' ';
    if (index === null && !confirm && !e.key.startsWith('Arrow')) return;
    e.preventDefault();
    e.stopPropagation();
    if (index === null) open();
    else if (moved !== null) setActive(moved);
    else if (confirm) pick(index);
    else if (e.key === 'Escape') close();
  }
  return { index, open, close, pick, setActive, onKeyDown };
}

export function ChoiceList(p: Props) {
  const id = useId();
  const list = useChoiceList(p);
  const expanded = list.index !== null;
  const selected = p.choices.find((c) => c.value === p.value);
  return (
    <div className="transfer-form-field choice-list">
      <span id={`${id}-label`}>{p.label}</span>
      <button
        type="button"
        role="combobox"
        aria-labelledby={`${id}-label ${id}-value`}
        aria-haspopup="listbox"
        aria-expanded={expanded}
        aria-controls={`${id}-list`}
        aria-activedescendant={expanded ? `${id}-${list.index}` : undefined}
        onClick={expanded ? list.close : list.open}
        onKeyDown={list.onKeyDown}
        onBlur={list.close}
      >
        <span id={`${id}-value`}>{selected?.content ?? p.placeholder}</span>
        <ChevronDown size={16} aria-hidden="true" />
      </button>
      {expanded && <Options {...p} id={id} list={list} />}
    </div>
  );
}

function Options({
  id,
  choices,
  value,
  list,
}: Props & { id: string; list: ReturnType<typeof useChoiceList> }) {
  return (
    <ul
      id={`${id}-list`}
      role="listbox"
      aria-labelledby={`${id}-label`}
      onMouseDown={(e) => e.preventDefault()}
    >
      {choices.map((c, i) => (
        <li
          key={c.value}
          id={`${id}-${i}`}
          ref={i === list.index ? reveal : undefined}
          role="option"
          aria-selected={c.value === value}
          data-active={i === list.index || undefined}
          onPointerMove={() => list.setActive(i)}
          onClick={() => list.pick(i)}
        >
          {c.content}
        </li>
      ))}
    </ul>
  );
}
