import type { ServiceKind } from '../../shared/types';
import { canService } from '../../simulation/service';
import type { VehicleProps } from './derive';

type Props = Omit<VehicleProps, 'vehicle'>;

function ServiceButton({
  ctx,
  consist,
  kind,
  label,
}: Props & { kind: ServiceKind; label: string }) {
  const reason =
    kind === 'water'
      ? canService(ctx.state, consist, 'water')
      : canService(ctx.state, consist);
  return (
    <button
      className="secondary"
      disabled={!!reason}
      onClick={() =>
        ctx.command({ type: 'service', consistId: consist.id, kind })
      }
    >
      {label}
    </button>
  );
}

function ServiceStatus({ ctx, consist }: Props) {
  return consist.service ? (
    <p role="status">
      {consist.status} · noch {Math.ceil(consist.service.remaining)} s
      Betriebszeit
    </p>
  ) : (
    <p className="subtle">
      {(canService(ctx.state, consist) &&
        canService(ctx.state, consist, 'water')) ??
        'Lok am Versorgungsstand bereit.'}
    </p>
  );
}

function DepotDriveButton({ ctx, consist }: Props) {
  const { automatic, handling, reservation } = ctx.sel;
  return (
    <button
      className="secondary full"
      disabled={automatic || handling || !!reservation || !!consist.service}
      onClick={() => {
        ctx.command({
          type: 'movementMode',
          consistId: consist.id,
          mode: 'shunt',
        });
        ctx.command({
          type: 'driveTo',
          consistId: consist.id,
          edgeId: 'depot',
          distance: ctx.state.network.edges.depot.geometry.length - 20,
        });
      }}
    >
      Fahrziel Lokschuppen
    </button>
  );
}

function FocusButtons({ ctx }: Pick<VehicleProps, 'ctx'>) {
  return (
    <>
      <button
        className="secondary full"
        onClick={() => ctx.controls.current?.focus({ x: -180, y: 465 })}
      >
        Lokstation zeigen
      </button>
      <button
        className="secondary full"
        onClick={() => ctx.controls.current?.focus({ x: 600, y: 350 })}
      >
        Bahnsteig und Wasserkran zeigen
      </button>
    </>
  );
}

export function DepotService({ ctx, consist }: VehicleProps) {
  return (
    <details className="depot-service">
      <summary>Lokdienst · Reparatur und Versorgung</summary>
      <p className="subtle">
        Kleiner Lokschuppen mit Kohlebansen und Wasserkran. Wasser gibt es auch
        am Bahnsteigkran. Für Kohle und Reparatur die Lok ohne Wagen zum
        Versorgungsstand im Schuppengleis fahren und dort anhalten.
      </p>
      <FocusButtons ctx={ctx} />
      <DepotDriveButton ctx={ctx} consist={consist} />
      <p className="subtle">
        Von der Westzufahrt westwärts fahren; W07 auf Lokschuppen stellen.
        Versorgung im hinteren Gleisabschnitt.
      </p>
      <ServiceStatus ctx={ctx} consist={consist} />
      <ServiceActions ctx={ctx} consist={consist} />
    </details>
  );
}

function ServiceActions({ ctx, consist }: Props) {
  return (
    <div className="service-actions">
      <ServiceButton
        ctx={ctx}
        consist={consist}
        kind="coal"
        label="Bekohlen · 30 s"
      />
      <ServiceButton
        ctx={ctx}
        consist={consist}
        kind="water"
        label="Wasser fassen · 45 s"
      />
      <ServiceButton
        ctx={ctx}
        consist={consist}
        kind="repair"
        label="Reparieren · 120 s"
      />
    </div>
  );
}
