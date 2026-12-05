import type { LabAsset } from './asset-lab-state';

export function smlViews() {
  return {
    '': '',
    side: ' · Seite rechts',
    opposite: ' · Seite links',
    front: ' · vorn',
    rear: ' · hinten',
  };
}
export function smlViewsSetup() {
  return new URLSearchParams(location.search).get('setup') === 'sml-views';
}

export function smlViewAngle(view: string, angle: number) {
  const base =
    { side: 0, opposite: Math.PI, front: Math.PI / 2, rear: -Math.PI / 2 }[
      view
    ] ?? 0;
  return base + (Math.cos(angle) < 0 ? Math.PI : 0);
}

export function smlViewDefaults(): LabAsset[] {
  return [
    ...['side', 'opposite', 'front', 'rear'].flatMap((view, row) =>
      [false, true].map((cab) => ({
        id: (cab ? 'B' : 'O') + (row + 1),
        kind: 'sml:' + (cab ? 'cab:' : 'plain:') + 'empty:' + view,
        x: cab ? 8 : -8,
        y: -8 + row * 7,
        angle: 0,
      })),
    ),
    { id: 'REF', kind: 'interlocking', x: 0, y: 22, angle: 0 },
  ];
}

export function smlCabCompareSetup() {
  return (
    new URLSearchParams(location.search).get('setup') === 'sml-cab-compare'
  );
}

export function smlCabCompareDefaults(): LabAsset[] {
  return [
    ...['front', 'rear'].flatMap((end, row) => [
      {
        id: 'SML' + row,
        kind: 'sml:cab:empty:' + end,
        x: -3,
        y: row * 8,
        angle: 0,
      },
      { id: 'G10' + row, kind: 'g10-end:' + end, x: 3, y: row * 8, angle: 0 },
    ]),
    { id: 'REF', kind: 'interlocking', x: 0, y: 18, angle: 0 },
  ];
}
