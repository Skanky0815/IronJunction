export function regionalPassengerNumber(key: string, offset: number) {
  if (key === 's7') return 'S 7 · ' + (703 + offset);
  if (key === 's2') return 'S 2 · ' + (357 + offset);
  if (key === 'p10') return 'P 10 · ' + (2109 + offset);
  if (key === 'p7') return 'P 7 · ' + (2303 + offset);
  if (key === 'p6') return 'P 6 · ' + (2124 + offset);
  if (key === 'p1') return 'P 1 · ' + (2101 + offset);
  if (key === 's102') return 'S 10.2 · ' + (1201 + offset);
  if (key === 'p8-oldenburg')
    return 'P 8 · ' + (offset < 5 ? 290 + offset : 1290 + offset - 5);
  if (key === 'p8-mecklenburg')
    return 'P 8 · ' + (offset < 13 ? 251 + offset : 1251 + offset - 13);
  if (key === 'p31m') return 'P 3.1 · ' + (offset + (offset < 41 ? 101 : 1060));
  if (key === 'p2m') return 'P 2 · ' + (offset + (offset < 6 ? 60 : 1054));
}
