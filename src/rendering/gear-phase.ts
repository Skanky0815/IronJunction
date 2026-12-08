const phases = new Map<string, number>();

export function publishGearPhase(vehicleId: string, phase: number) {
  phases.set(vehicleId, phase);
}

export const gearPhase = (vehicleId: string) => phases.get(vehicleId);

export function forgetGearPhase(vehicleId: string) {
  phases.delete(vehicleId);
}
