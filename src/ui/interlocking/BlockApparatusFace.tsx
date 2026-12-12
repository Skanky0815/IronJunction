export function BlockApparatusFace({
  neighbour,
  direction,
  state,
  label,
  blocked,
}: {
  neighbour: string;
  direction: string;
  state: string;
  label: string;
  blocked: boolean;
}) {
  return (
    <span
      className={`block-apparatus-cell ${blocked ? 'is-blocked' : 'is-clear'}`}
      title={`${label}: ${direction} · ${state}`}
      aria-label={`${label}: ${direction} · ${state}`}
    >
      <span className="block-apparatus-knob" aria-hidden="true" />
      <i aria-hidden="true" />
      <span className="block-apparatus-plate">
        <b>{label}</b>
        <span className="route-switch-plate-rule" aria-hidden="true" />
        <span>{neighbour}</span>
      </span>
    </span>
  );
}
