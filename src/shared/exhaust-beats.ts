import { hasG12Chassis } from './g12-family';
export function exhaustBeats(model: string) {
  if (
    hasG12Chassis(model) ||
    model === 'Preußische P 10' ||
    model === 'Preußische S 10.2' ||
    model === 'Sächsische XVIII H' ||
    model === 'Preußische G 8.3' ||
    model === 'Preußische T 6'
  )
    return 6;
  if (
    model === 'Oldenburgische S 5.2' ||
    model === 'Elsaß-Lothringische S 3' ||
    model === 'Oldenburgische S 3' ||
    model === 'Preußische T 0' ||
    model === 'Preußische G 5.4' ||
    model === 'Preußische G 4.2' ||
    model === 'Preußische G 4.3' ||
    model === 'Preußische G 7.2' ||
    model === 'Preußische G 7.3' ||
    model === 'Preußische P 3.2'
  )
    return 2;
  return 4;
}
