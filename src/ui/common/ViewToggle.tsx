import { useRef } from 'react';
import type { PointerEvent, MouseEvent } from 'react';

type Props = {
  label: string;
  text: string;
  checked: boolean;
  title?: string;
  disabled?: boolean;
  onToggle: () => void;
  onSwipe?: (enabled: boolean) => void;
};

function useToggleGestures(props: Props) {
  const start = useRef<number | null>(null),
    swiped = useRef(false);
  const up = (e: PointerEvent<HTMLButtonElement>) => {
    const delta = e.clientX - (start.current ?? e.clientX);
    start.current = null;
    if (Math.abs(delta) < 14 || props.disabled) return;
    swiped.current = true;
    if (props.onSwipe) props.onSwipe(delta > 0);
    else if (delta > 0 !== props.checked) props.onToggle();
  };
  return {
    onPointerDown: (e: PointerEvent<HTMLButtonElement>) => {
      start.current = e.clientX;
      swiped.current = false;
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerUp: up,
    onPointerCancel: () => {
      start.current = null;
    },
    onClick: (e: MouseEvent<HTMLButtonElement>) => {
      if (!swiped.current || e.detail === 0) props.onToggle();
      swiped.current = false;
    },
  };
}

export function ViewToggle(props: Props) {
  const gestures = useToggleGestures(props);
  return (
    <button
      type="button"
      className="view-toggle"
      role="switch"
      aria-label={props.label}
      aria-checked={props.checked}
      disabled={props.disabled}
      title={props.title}
      {...gestures}
    >
      <span>{props.text}</span>
      <i className="toggle-track" aria-hidden="true">
        <i />
      </i>
    </button>
  );
}
