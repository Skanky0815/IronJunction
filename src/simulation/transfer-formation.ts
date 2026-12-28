import { transferCrewCost, TRANSFER_BRAKEMAN_COST } from './transfer-crew-cost';
import type {
  Consist,
  GameState,
  TransferFormationApproval,
  TransferTrip,
  Vehicle,
} from '../shared/types';
import {
  brakeEquipment,
  DEFAULT_FREIGHT_BRAKES,
  freightBrakeReport,
  type FreightBrakeRule,
} from './freight-brakes';
import { brakeVmaxKmh, formationCapKmh } from './brake-vmax';
import { neighbourPortal, type Running } from './neighbour-connection';
import {
  FORMATION_FINES,
  formationVehicles,
  pwgViolation,
  tailViolation,
  type FormationViolation,
} from './transfer-formation-rules';
import { exitOrder, pushedViolation } from './transfer-pushed';

export function transferBrakeRule(
  s: GameState,
  neighbourId: string,
  running: Running = 'outbound',
) {
  const portal = neighbourPortal(s.network, neighbourId, running);
  return (
    s.network.lines.find((l) => l.id === portal?.lineId)?.freightBraking ??
    DEFAULT_FREIGHT_BRAKES
  );
}

export function availableBrakemen(
  s: GameState,
  c: Pick<Consist, 'vehicleIds'>,
) {
  return c.vehicleIds.filter(
    (id) => brakeEquipment(s.vehicles[id]).handWeight > 0,
  );
}

function brakeViolations(
  report: ReturnType<typeof freightBrakeReport>,
): FormationViolation[] {
  return [
    ...(report.brakeWeight + 1e-6 < report.requiredWeight
      ? [
          {
            code: 'braking',
            fine: FORMATION_FINES.braking,
            message: `Bremsgewicht ${report.brakeWeight.toFixed(1)} t statt erforderlicher ${report.requiredWeight.toFixed(1)} t. Weitere Handbremsen besetzen oder Zugmasse verringern.`,
          },
        ]
      : []),
    ...(report.unbrakedIds.length
      ? [
          {
            code: 'distribution',
            fine: FORMATION_FINES.distribution,
            message:
              'Mehr als acht ungebremste Wagenachsen hintereinander. Besetzte Bremswagen im Zug verteilen.',
          },
        ]
      : []),
  ];
}

export function transferFormation(
  s: GameState,
  c: Consist,
  neighbourId: string,
  selected: string[] = [],
) {
  return formationReport(
    s,
    c.vehicleIds,
    neighbourId,
    selected,
    pushedViolation(exitVehicles(s, c, neighbourId)),
  );
}

export function returnFormation(
  s: GameState,
  trip: Pick<TransferTrip, 'locomotiveId' | 'neighbourId'>,
  wagonIds: string[],
  selected: string[] = [],
) {
  return formationReport(
    s,
    [trip.locomotiveId, ...wagonIds],
    trip.neighbourId,
    selected,
    [],
    'inbound',
  );
}

function formationVmax(
  vehicles: Vehicle[],
  rule: FreightBrakeRule,
  brakemen: string[],
) {
  const cap = formationCapKmh(vehicles);
  const kmh = brakeVmaxKmh(vehicles, rule, brakemen, cap);
  return { kmh: Math.min(kmh, cap), braked: kmh < cap };
}

export function formationReport(
  s: GameState,
  vehicleIds: string[],
  neighbourId: string,
  selected: string[],
  extra: FormationViolation[],
  running: Running = 'outbound',
) {
  const vehicles = formationVehicles(vehicleIds.map((id) => s.vehicles[id]));
  const rule = transferBrakeRule(s, neighbourId, running);
  const brakemen = availableBrakemen(s, { vehicleIds })
    .filter((id) => selected.includes(id))
    .sort();
  const brakes = freightBrakeReport(vehicles, rule, brakemen);
  const violations = [
    ...extra,
    ...formationViolations(vehicles, brakemen, rule, brakes),
  ];
  return {
    key: formationKey(neighbourId, rule, brakemen, vehicles, violations),
    brakemen,
    vehicles,
    brakes,
    vmax: formationVmax(vehicles, rule, brakemen),
    violations,
    ...formationCosts(brakemen, violations),
  };
}

export function approveTransferFormation(
  s: GameState,
  c: Consist,
  neighbourId: string,
  approval?: TransferFormationApproval,
) {
  return approveReport(
    transferFormation(s, c, neighbourId, approval?.brakemen),
    approval,
  );
}

export function approveReport(
  report: ReturnType<typeof formationReport>,
  approval?: TransferFormationApproval,
) {
  if (
    approval &&
    (approval.key !== report.key ||
      approval.brakemen.length !== report.brakemen.length)
  )
    throw Error('Zugbildung geändert. Übergabe erneut prüfen.');
  if (report.violations.length && !approval?.acceptViolations)
    throw Error(
      'Zugbildung prüfen: Korrekturen wählen oder die angezeigte Strafzahlung ausdrücklich akzeptieren.',
    );
  return {
    key: report.key,
    brakemen: report.brakemen,
    acceptViolations: !!report.violations.length,
    crewCost: report.crewCost,
    settled: false,
  };
}

export function formationViolations(
  vehicles: Vehicle[],
  brakemen: string[],
  rule: ReturnType<typeof transferBrakeRule>,
  brakes: ReturnType<typeof freightBrakeReport>,
) {
  const hasWagons = vehicles.some((v) => v.kind !== 'locomotive');
  return hasWagons
    ? [
        ...pwgViolation(vehicles),
        ...brakeViolations(brakes),
        ...tailViolation(
          vehicles,
          brakemen,
          rule.gradientPermille,
          rule.speedKmh,
        ),
      ]
    : [];
}

function formationCosts(brakemen: string[], violations: FormationViolation[]) {
  return {
    crewCost: transferCrewCost(brakemen),
    fine: violations.reduce((sum, v) => sum + v.fine, 0),
  };
}

function exitVehicles(s: GameState, c: Consist, neighbourId: string) {
  return exitOrder(s, c, neighbourId)?.map((id) => s.vehicles[id]) ?? null;
}

function formationKey(
  neighbourId: string,
  rule: ReturnType<typeof transferBrakeRule>,
  brakemen: string[],
  vehicles: Vehicle[],
  violations: FormationViolation[],
) {
  return JSON.stringify([
    neighbourId,
    TRANSFER_BRAKEMAN_COST,
    rule,
    brakemen,
    vehicles.map((v) => [v.id, v.model, v.kind, v.weight, v.load, v.brakeCab]),
    violations,
  ]);
}
