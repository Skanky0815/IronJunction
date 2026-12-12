import type { KeyboardEvent, MouseEvent } from 'react';

export function hoverHandlers(enter: () => void, leave: () => void) {
  return {
    onPointerEnter: enter,
    onPointerLeave: leave,
    onFocus: enter,
    onBlur: leave,
  };
}
export function inspectionHandlers(inspect: () => void) {
  return {
    onContextMenu: (event: MouseEvent) => {
      event.preventDefault();
      inspect();
    },
    onKeyDown: (event: KeyboardEvent) => {
      if (event.key !== 'Enter' || !event.altKey) return;
      event.preventDefault();
      inspect();
    },
  };
}
