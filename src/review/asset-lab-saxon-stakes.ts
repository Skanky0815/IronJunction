import type { LabAsset } from './asset-lab-state';
export const rmSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'saxrm';
export function describeRm() {
  document.querySelector('.toolbar > span')!.textContent =
    'Sachsen · Rm 47072 und 56298';
  document.querySelector('footer')!.textContent =
    'S1 und S4 · 47072 · S2 und S3 · 56298 · S3 Rundholz · S4 Schnittholz · REF Stellwerk';
}
export function saxonDefaults(): LabAsset[] {
  const grey = rmSetup() ? 'sax15-rm12' : 'sax15-grey',
    brown = rmSetup() ? 'sax15-rm18' : 'sax15';
  return [
    { id: 'S1', kind: 'flat:' + grey + ':model', x: 0, y: -9, angle: 0.15 },
    { id: 'S2', kind: 'flat:' + brown + ':side', x: 0, y: -3, angle: 0 },
    {
      id: 'S3',
      kind: 'flat:' + brown + ':logs',
      x: 0,
      y: 3,
      angle: Math.PI + 0.15,
    },
    {
      id: 'S4',
      kind: 'flat:' + grey + ':boards',
      x: 0,
      y: 9,
      angle: Math.PI + 0.15,
    },
    { id: 'REF', kind: 'interlocking', x: 14, y: 0, angle: 0 },
  ];
}
