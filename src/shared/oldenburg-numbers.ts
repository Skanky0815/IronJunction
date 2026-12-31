const passengerNumbers = [
  107, 108, 109, 110, 111, 116, 129, 130, 131, 132, 133, 134, 139, 140, 141,
  142, 143, 144, 150,
];
const expressNumbers = [151, 152, 153, 154, 160, 161];
export function oldenburgNumber(
  key: string,
  serial: number,
  kind: 'purchase' | 'service',
) {
  const i = 2 * (serial - 1) + Number(kind === 'service');
  if (key === 'p41o')
    return (
      'P 4.1 · ' + (passengerNumbers[i] ?? 151 + i - passengerNumbers.length)
    );
  if (key === 's3o')
    return 'S 3 · ' + (expressNumbers[i] ?? 162 + i - expressNumbers.length);
}
