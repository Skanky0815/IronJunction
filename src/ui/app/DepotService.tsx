import type { ServiceKind } from '../../shared/types';
import { canService } from '../../simulation/service';
import type { VehicleProps } from './derive';
import { WorkshopInfo, repairLabel } from './WorkshopInfo';

type Props = Omit<VehicleProps, 'vehicle'>;

function ServiceButton({
  ctx,
  consist,
  kind,
  label,
}: Props & { kind: ServiceKind; label: string }) {
  const reason = canService(ctx.state, consist, kind);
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
          edgeId: 'shed',
          distance: ctx.state.network.edges.shed.geometry.length - 20,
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
        onClick={() => ctx.controls.current?.focus({ x: 110, y: 368 }, 6)}
      >
        Lokstation zeigen
      </button>
    </>
  );
}

export function DepotService({ ctx, consist }: VehicleProps) {
  return (
    <details className="depot-service">
      <summary>Lokdienst · Reparatur und Versorgung</summary>
      <p className="subtle">
        Wasserkran im Vorfeld des Lokschuppens: Lok auswählen und den Kran auf
        der Karte anklicken. Die Lok hält passend zur Wasserluke und beginnt
        automatisch mit dem Wasserfassen. Kohle gibt es nach Klick auf die
        Bekohlung automatisch aus dem endlichen Bansenvorrat. Kohlewagen auf dem
        Nachfüllgleis neben dem Bansen entladen. Reparatur und Wartung erfolgen
        im Schuppen; die Werkstatt hat zwei Plätze.
      </p>
      <FocusButtons ctx={ctx} />
      <DepotDriveButton ctx={ctx} consist={consist} />
      <CoalDriveButton ctx={ctx} consist={consist} />
      <p className="subtle">
        Ins Bw geht es über Gleis 3 und die EKW am Westkopf; Fahrten zum Kran
        planen nötige Richtungswechsel selbst. Die Dreiwegweiche W10/W14 führt
        in die beiden Schuppengleise und ins Kohle-Nachfüllgleis.
      </p>
      <ServiceStatus ctx={ctx} consist={consist} />
      <WorkshopInfo state={ctx.state} consist={consist} />
      <ServiceActions ctx={ctx} consist={consist} />
    </details>
  );
}

function ServiceActions({ ctx, consist }: Props) {
  return (
    <div className="service-actions">
      <ServiceButton ctx={ctx} consist={consist} kind="coal" label="Bekohlen" />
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
        label={repairLabel(ctx.state.vehicles[consist.vehicleIds[0]])}
      />
    </div>
  );
}

function CoalDriveButton({ ctx, consist }: Props) {
  return (
    <button
      className="secondary full"
      disabled={!!consist.service}
      onClick={() =>
        ctx.command({
          type: 'driveToCoalCrane',
          vehicleId: consist.vehicleIds[0],
          craneId: 'bw',
        })
      }
    >
      Fahrziel Bekohlung
    </button>
  );
}
