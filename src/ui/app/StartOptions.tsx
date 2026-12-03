import { ViewToggle } from '../common/ViewToggle';
import type { AppCtx } from './derive';
import { setViewAids, viewAids } from './view-aids';

export function AidsToggle({ ctx }: { ctx: AppCtx }) {
  const aids = viewAids(ctx),
    enabled = aids.some(Boolean);
  const status = aids.every(Boolean) ? 'An' : enabled ? 'Teilweise an' : 'Aus';
  return (
    <ViewToggle
      label="Alle Hilfsmarkierungen"
      text={`Hilfsmarkierungen · ${status}`}
      checked={enabled}
      onToggle={() => setViewAids(ctx, !enabled)}
      onSwipe={(value) => setViewAids(ctx, value)}
    />
  );
}

function AutomaticToggle({ ctx }: { ctx: AppCtx }) {
  const automatic = ctx.state.interlockingMode === 'automatic';
  const busy =
    ctx.state.reservations.length > 0 || ctx.state.preparedRoutes.length > 0;
  return (
    <>
      <ViewToggle
        label="Automatische Stellwerke"
        text={`Automatische Stellwerke · ${automatic ? 'An' : 'Aus'}`}
        checked={automatic}
        disabled={busy}
        title={busy ? 'Vor dem Wechsel alle Fahrstraßen auflösen.' : undefined}
        onToggle={() =>
          ctx.command({
            type: 'interlockingMode',
            mode: automatic ? 'manual' : 'automatic',
          })
        }
      />
      {busy && <p>Vor dem Wechsel alle Fahrstraßen auflösen.</p>}
    </>
  );
}

export function StartOptions({ ctx }: { ctx: AppCtx }) {
  return (
    <section className="start-options" aria-label="Dein Einstieg">
      <h3>Dein Einstieg</h3>
      <p>
        Neu hier? Schalte für den Einstieg beide Hilfen ein. Du kannst sie
        jederzeit wieder ausschalten.
      </p>
      <AidsToggle ctx={ctx} />
      <p>
        Markiert Fahrziele, Auswahl, Gleisnamen und Belegung. Im Stellwerk
        werden Fahrstraßen, Signale und Weichen beim Überfahren der Hebel
        hervorgehoben. Alle Hilfsmarkierungen kannst du jederzeit unter Optionen
        → Ansicht wieder ausschalten oder einzeln anpassen.
      </p>
      <AutomaticToggle ctx={ctx} />
      <p>
        Automatisch stellt das Stellwerk Weichen, Fahrstraßen und Signale für
        deine Fahraufträge. Aus: Du bedienst die Hebel selbst.
      </p>
      <p className="start-options-note">
        Später ändern: Optionen → Ansicht bzw. Stellwerk. Namen und Nummern
        blendest du zusätzlich mit Shift ein.
      </p>
    </section>
  );
}
