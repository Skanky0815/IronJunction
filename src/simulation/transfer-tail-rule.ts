const SPEEDS = [15, 20, 25, 30, 35, 40, 45, 50, 55, 60];
const PERCENTAGES = [
  [6, 6, 6, 6, 7, 9, 12, 15, 19, 22],
  [6, 6, 6, 6, 8, 10, 13, 16, 20, 23],
  [6, 6, 6, 7, 9, 11, 14, 18, 21, 25],
  [6, 6, 6, 8, 10, 12, 16, 19, 22, 26],
  [6, 6, 7, 9, 11, 14, 17, 20, 24, 28],
];

export function tailAxleAllowance(
  brakeAxles: number,
  gradient: number,
  speedKmh: number,
) {
  const row = PERCENTAGES[Math.max(0, Math.min(4, Math.ceil(gradient) - 1))];
  const speedIndex = SPEEDS.findIndex((speed) => speed >= speedKmh);
  const percent = row[speedIndex < 0 ? row.length - 1 : speedIndex];
  return Math.max(6, Math.floor((brakeAxles * 50) / percent));
}
