import type { MovementMode } from '../../shared/types';
import type { VehicleProps } from './derive';
import { useShortcut } from '../keyboard/useShortcut';

function ModeButton({
  ctx,
  consist,
  mode,
  label,
}: Omit<VehicleProps, 'vehicle'> & { mode: MovementMode; label: string }) {
  const { automatic, handling, reservation } = ctx.sel;
  const shortcut = useShortcut('mode', 'Rangier- / Zugfahrt umschalten');
  return (
    <button
      {...shortcut.props}
      title={shortcut.title}
      className={consist.movementMode === mode ? 'active' : ''}
      aria-pressed={consist.movementMode === mode}
      disabled={automatic || handling || !!reservation || !!consist.service}
      onClick={() =>
        ctx.command({ type: 'movementMode', consistId: consist.id, mode })
      }
    >
      {label}
    </button>
  );
}

function AutomaticMode({ consist }: Pick<VehicleProps, 'consist'>) {
  return (
    <div
      className="type-pill"
      role="status"
      aria-label="Betriebsart des Streckendienstes"
      data-movement-mode={consist.movementMode}
    >
      {consist.movementMode === 'train'
        ? 'Zugfahrt · gesamter Verband'
        : 'Rangierfahrt · Umsetzen / Kuppeln'}
    </div>
  );
}

export function MovementControls({ ctx, consist }: VehicleProps) {
  return (
    <>
      {ctx.sel.automatic && <AutomaticMode consist={consist} />}
      {ctx.sel.powered && (
        <div className="movement-mode" role="group" aria-label="Betriebsart">
          <ModeButton
            ctx={ctx}
            consist={consist}
            mode="shunt"
            label="Rangierfahrt"
          />
          <ModeButton
            ctx={ctx}
            consist={consist}
            mode="train"
            label="Zugfahrt"
          />
        </div>
      )}
      <p className="subtle">
        {consist.movementMode === 'shunt'
          ? 'Gleissperrsignale geben den gesicherten Rangierweg frei. Hauptsignale bleiben auf Hp 0.'
          : 'Hauptsignale geben die Zugfahrstraße frei. Der gesamte Fahrweg muss frei von Fahrzeugen sein.'}
      </p>
    </>
  );
}
