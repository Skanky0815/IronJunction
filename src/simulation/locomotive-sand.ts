import { regionalKey } from '../shared/t3-regional';
export function sandCapacity(key: string) {
  const capacities: Record<string, number> = {
    itv: 200,
    dii: 100,
    r33: 100,
    dxi: 100,
    ptl: 50,
    t3: 100,
    t51o: 150,
    t51: 150,
    t52: 150,
    t91: 150,
    t92: 150,
    t93: 150,
    t4m: 150,
    t9el: 150,
    t12el: 150,
    t9w: 150,
    t11: 150,
    t12: 150,
    g8: 300,
    'g81-elsass': 300,
    'g81-mecklenburg': 300,
    p8: 250,
  };
  if (regionalKey(key)) return 100;
  return capacities[key] ?? 200;
}
