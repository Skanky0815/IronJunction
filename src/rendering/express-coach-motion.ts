export type ExpressMotion = { door: number; side: number; loaded?: boolean };
export const expressIsDoor = (p: { id: string }) =>
  p.id.startsWith('express:entry-door:') || p.id.startsWith('express:cargo:');
export function expressDoorDrives(door: number, doorSide: number) {
  const angle = Math.max(0, Math.min(1, door)) * Math.PI * 0.48;
  return Object.fromEntries(
    [-1, 1].flatMap((end) =>
      [-1, 1].map((side) => [
        `entry:${end}:${side}`,
        doorSide === 0 || side === doorSide ? -end * side * angle : 0,
      ]),
    ),
  );
}
