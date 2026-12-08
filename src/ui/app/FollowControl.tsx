import { Video } from 'lucide-react';
import type { VehicleProps } from './derive';

export function FollowControl({ ctx, vehicle, consist }: VehicleProps) {
  const active = ctx.ui.panels.following === vehicle.id;
  const label = active
    ? 'Kameraverfolgung beenden'
    : vehicle.kind === 'locomotive'
      ? 'Lok verfolgen'
      : 'Fahrzeug verfolgen';
  return (
    <button
      type="button"
      className={`vehicle-follow icon-button secondary compact ${active ? 'active' : ''}`}
      data-testid="follow-toggle"
      aria-label={label}
      aria-pressed={active}
      title={label}
      disabled={!!consist.offstage}
      onClick={() => ctx.controls.current?.follow(active ? null : vehicle.id)}
    >
      <Video size={16} />
    </button>
  );
}
