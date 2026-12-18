export function hoverHandlers(enter: () => void, leave: () => void) {
  return {
    onPointerEnter: enter,
    onPointerLeave: leave,
    onFocus: enter,
    onBlur: leave,
  };
}
