const passengerNumbers = [
  107, 108, 109, 110, 111, 116, 129, 130, 131, 132, 133, 134, 139, 140, 141,
  142, 143, 144, 150,
];
const expressNumbers = [151, 152, 153, 154, 160, 161];
const lentzNumbers = [210, 205, 206, 209, 211, 223, 224, 225, 248, 249, 250];
export function oldenburgNumber(
  key: string,
  serial: number,
  kind: 'purchase' | 'service',
) {
  const i = 2 * (serial - 1) + Number(kind === 'service');
  if (key === 's52o')
    return 'S 5.2 · ' + (lentzNumbers[i] ?? 251 + i - lentzNumbers.length);
  if (key === 'p41o')
    return (
      'P 4.1 · ' + (passengerNumbers[i] ?? 151 + i - passengerNumbers.length)
    );
  if (key === 's3o')
    return 'S 3 · ' + (expressNumbers[i] ?? 162 + i - expressNumbers.length);
}
