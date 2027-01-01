import { point as p, type Vec3 } from './modular/assembly';
import { pwiRear } from './pr-pwi';
const ends = [-1, 1];
export function postAnchors(
  a: Record<string, Vec3>,
  v: 'prPPost86' | 'prPwi99',
) {
  for (const id of [
    'door:-1',
    'gangway:-1',
    'boarding:-1:-1',
    'boarding:-1:1',
    'step:-1:-1',
    'step:-1:1',
    'gate:-1:-1',
    'gate:-1:1',
  ])
    delete a[id];
  const x = v === 'prPwi99' ? 0.84 : 1.71;
  a['cargo:luggage'] = p(x, 0, 1.23);
  for (const s of ends) a['loading:0:' + s] = p(x, s * 1.55, 1.23);
  if (v === 'prPwi99') {
    a['door:-1'] = p(-pwiRear, 0, 1.21);
    for (const s of ends)
      for (const x of [-2.35, 0.84])
        a['baggage:' + s + ':' + x] = p(x, s * 1.55, 1.23);
    return;
  }
  for (const s of ends) {
    a['post:' + s] = p(1.71, s * 1.55, 1.22);
    a['baggage:' + s] = p(-2.72, s * 1.55, 1.22);
  }
}
