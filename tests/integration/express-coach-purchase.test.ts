import { prLongKeys, prLong } from '../../src/shared/pr-local';
import { expect, it } from 'vitest';
import { vehicleKind } from '../../src/rendering/vehicle-kinds';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { applyCommand } from '../../src/simulation/engine';
import { book, upkeepRate } from '../../src/simulation/ledger';
import { offerFor, purchasedVehicle } from '../../src/simulation/procurement';
import { wagonClasses } from '../../src/simulation/wagon-classes';
import { validateSave } from '../../src/persistence/save';
it.each([
  ['wueGep', 17600, 5.5],
  ['wueA', 22000, 6.5],
  ['wueB', 22000, 6.5],
  ['wueBOlive', 22000, 6.5],
  ['wueC', 22000, 6.5],
  ['wueCIV', 22000, 6.5],
  ['wueBC39', 22000, 6.5],
  ['badABBi96', 34100, 10],
  ['badCCi97', 33000, 10],
  ['badABBi99', 34100, 10],
  ['badABBi03', 34100, 10],
  ['badABCCi02', 34100, 10],
  ['badCCi99', 33000, 10],
  ['badCCi02', 33000, 10],
  ['wueC72', 22000, 6.5],
  ['wueE', 16500, 5],
  ['wueE4', 16500, 5],
  ['ci05', 16500, 5],
  ['badBCi95', 16500, 5],
  ['badBi98', 16500, 5],
  ['badBi12', 16500, 5],
  ['badCid87', 16500, 5],
  ['badCi92', 16500, 5],
  ['badCi10', 16500, 5],
  ['badCi01', 16500, 5],
  ['badBCi11', 16500, 5],
  ['badDi11', 16500, 5],
  ...prLongKeys.map((k) => [k, 11000, 3.5] as const),
  ['prAB91', 11000, 3.5],
  ['prBC91Car', 11000, 3.5],
  ['prC91', 11000, 3.5],
  ['prAB83I9', 11000, 3.5],
  ['prBC83', 11000, 3.5],
  ['prC83I10', 11000, 3.5],
  ['prAB83', 11000, 3.5],
  ['prC83', 11000, 3.5],
  ['prABi96M', 11000, 3.5],
  ['prABi96V', 11000, 3.5],
  ['prDi91', 11000, 3.5],
  ['prDi94', 11000, 3.5],
  ['prBCi91', 11000, 3.5],
  ['prBCi91V', 11000, 3.5],
  ['prABi91', 11000, 3.5],
  ['prCi91', 11000, 3.5],
  ['prBCi86', 11000, 3.5],
  ['prCi86', 11000, 3.5],
  ['prCi86b', 11000, 3.5],
  ['prDi86', 11000, 3.5],
  ['di08', 16500, 5],
  ['gwl', 9900, 3],
  ['pwpostl', 9000, 2.5],
  ['bcl05', 9200, 3],
  ['cl06a', 9100, 2.5],
  ['cl06b', 9100, 2.5],
  ['bay01', 39500, 12],
  ['sax959', 46600, 14],
  ['sax961', 46600, 14],
  ['sax24', 46600, 14],
  ['sax1047', 46600, 14],
  ['sax64', 46600, 14],
  ['sax1808', 46600, 14],
  ['sax250', 35200, 10.5],
  ['pr214', 22000, 6.5],
  ['pr1538', 22000, 6.5],
  ['pr2429', 22000, 6.5],
  ['pr2282', 22000, 6.5],
  ['pr2653', 22000, 6.5],
  ['pr2842', 22300, 6.5],
  ['pr1184', 22000, 6.5],
  ['bay1270', 23100, 7],
  ['sax503', 24200, 7.5],
  ['sax122', 24200, 7.5],
  ['sax10', 46600, 14],
  ['sax09', 46600, 14],
  ['bay08', 46200, 14],
  ['bay11', 44600, 13.5],
  ['bay06', 32100, 9.5],
  ['ab4u', 46200, 14],
  ['ab6u', 52800, 16],
  ['wl6u', 62500, 19],
  ['b4u', 46200, 14],
  ['bc4u', 44000, 13],
  ['c4u', 44000, 13],
] as const)(
  'purchases, delivers and restores %s with matching costs and dimensions',
  (key, price, upkeep) => {
    const s = loadingWorld(),
      spec = wagonClasses.find((c) => c.key === key)!;
    book(s, 'Fracht', 200000, 'Testguthaben');
    expect(offerFor(spec.model)).toMatchObject({
      price,
      upkeep,
      kind: 'coach',
    });
    applyCommand(s, { type: 'buyVehicle', model: spec.model });
    expect(s.ledger.balance).toBe(225000 - price);
    expect(validateSave(structuredClone(s))).toEqual(s);
    const previous = upkeepRate(s);
    applyCommand(s, { type: 'requestFreight' });
    expect(s.consists.find((c) => c.id === 'uebergabe')!.vehicleIds).toContain(
      'kauf-1',
    );
    expect(s.vehicles['kauf-1']).toMatchObject({
      model: spec.model,
      administration: key.startsWith('bad')
        ? 'baden'
        : key.startsWith('wue') || key === 'ci05' || key === 'di08'
          ? 'wuerttemberg'
          : key.startsWith('sax')
            ? 'sachsen'
            : key.startsWith('bay') ||
                ['bcl05', 'cl06a', 'cl06b', 'gwl', 'pwpostl'].includes(key)
              ? 'bayern'
              : 'preussen',
      length: spec.length,
      weight: spec.weight,
      load: 0,
      owner: 'Rail & Freight',
      purchaseCost: price,
      operatingCost: upkeep,
    });
    expect(upkeepRate(s) - previous).toBe(upkeep);
    expect(s.orders.some((o) => o.vehicleId === 'kauf-1')).toBe(false);
    expect(validateSave(structuredClone(s))).toEqual(s);
  },
);

it.each([
  ['pr214', 'AB3i 214', 'AB3i 215'],
  ['pr1538', 'C3i 1538', 'C3i 1539'],
  ['pr2429', 'CD3i 2429', 'CD3i 2430'],
  ['pr2282', 'CD3i 2282', 'CD3i 2283'],
  ['pr2653', 'D3i 2653', 'D3i 2654'],
  ['pr2842', 'D3i 2842', 'D3i 2843'],
  ['pr1184', 'BC3i 1184', 'BC3i 1185'],
  ['bay1270', 'ABi 1270', 'ABi 1271'],
  ['sax09', 'ABBü 113', 'ABBü 114'],
  ['sax959', 'ABC4ü 959', 'ABC4ü 960'],
  ['sax961', 'ABC4ü 961', 'ABC4ü 962'],
  ['sax24', 'A4ü 24', 'A4ü 25'],
  ['sax1047', 'ABCCü 1047', 'ABCCü 1048'],
  ['sax64', 'ABBü 64', 'ABBü 65'],
  ['sax1808', 'C4ü 1808', 'C4ü 1809'],
  ['sax250', 'ABBü 250', 'ABBü 251'],
  ['sax241a', 'Pw4ü 43101', 'Pw4ü 43102'],
  ['sax241b', 'Pw4ü 43101', 'Pw4ü 43102'],
  ['sax503', 'ABBü 503', 'ABBü 504'],
  ['sax122', 'ABBü 122', 'ABBü 123'],
  ['sax10', 'ABCCü 911', 'ABCCü 912'],
])(
  'assigns consecutive %s numbers and restricts the offer to the respective railway',
  (key, first, second) => {
    const model = wagonClasses.find((c) => c.key === key)!.model;
    expect(offerFor(model)?.suppliers).toEqual([
      key.startsWith('pr')
        ? 'preussen'
        : key === 'bay1270'
          ? 'bayern'
          : 'sachsen',
    ]);
    const s = loadingWorld();
    book(s, 'Fracht', 200000, 'Testguthaben');
    for (let i = 0; i < 2; i++) applyCommand(s, { type: 'buyVehicle', model });
    expect(s.purchases.map((p) => purchasedVehicle(p).number)).toEqual([
      first,
      second,
    ]);
  },
);

it('keeps gas and electric ABC4ü numbers distinct in mixed orders', () => {
  const s = loadingWorld();
  book(s, 'Fracht', 500000, 'Testguthaben');
  for (const key of ['sax961', 'sax961', 'sax959', 'sax959', 'sax961']) {
    const model = wagonClasses.find((c) => c.key === key)!.model;
    applyCommand(s, { type: 'buyVehicle', model });
  }
  expect(s.purchases.map((p) => purchasedVehicle(p).number)).toEqual([
    'ABC4ü 961',
    'ABC4ü 962',
    'ABC4ü 964',
    'ABC4ü 966',
    'ABC4ü 967',
  ]);
});

it.each([
  ['wueA', 1],
  ['wueB', 1],
  ['wueGep', 13],
  ['wueBC39', 39],
  ['badABBi96', 11110],
  ['badCCi97', 11811],
  ['badABBi99', 13017],
  ['badABBi03', 14424],
  ['badABCCi02', 14448],
  ['badCCi99', 13038],
  ['badCCi02', 14467],
  ['wueC72', 72],
  ['wueE', 2401],
  ['wueE4', 2704],
  ['badBCi95', 1397],
  ['badBi98', 12305],
  ['badBi12', 1229],
  ['badCid87', 7963],
  ['badCi92', 1365],
  ['badCi10', 13625],
  ['badCi01', 13717],
  ['badBCi11', 1420],
  ['badDi11', 13500],
  ...prLongKeys.map((k) => [k, Number(prLong[k].number)] as const),
  ['prAB91', 541],
  ['prBC91Car', 891],
  ['prC91', 1841],
  ['prAB83I9', 521],
  ['prBC83', 881],
  ['prC83I10', 1821],
  ['prAB83', 501],
  ['prC83', 1801],
  ['prABi96M', 451],
  ['prABi96V', 471],
  ['prDi91', 2701],
  ['prDi94', 2731],
  ['prBCi91', 1011],
  ['prBCi91V', 1031],
  ['prABi91', 425],
  ['prCi91', 1701],
  ['prBCi86', 903],
  ['prCi86', 1488],
  ['prCi86b', 1489],
  ['prDi86', 2450],
  ['ci05', 2914],
  ['di08', 11082],
] as const)('numbers %s on every purchase', (key, start) => {
  const c = wagonClasses.find((w) => w.key === key)!;
  expect(offerFor(c.model)?.suppliers).toEqual([
    key.startsWith('pr')
      ? 'preussen'
      : key.startsWith('bad')
        ? 'baden'
        : 'wuerttemberg',
  ]);
  const s = loadingWorld();
  book(s, 'Fracht', 50000, 'Testguthaben');
  for (let i = 0; i < 2; i++)
    applyCommand(s, { type: 'buyVehicle', model: c.model });
  const cars = s.purchases.map((p) => purchasedVehicle(p));
  expect(cars.map(vehicleKind)).toEqual(['local', 'local']);
  expect(cars.map((v) => v.number)).toEqual([
    c.mark + ' ' + start,
    c.mark + ' ' + (start + (key === 'prCi86' || key === 'prCi86b' ? 2 : 1)),
  ]);
});

it('separates the numbers of early and late Württemberg coaches', () => {
  const s = loadingWorld();
  book(s, 'Fracht', 500000, 'Testguthaben');
  for (const key of ['wueCIV', 'wueC', 'wueB', 'wueBOlive', 'wueCIV']) {
    const model = wagonClasses.find((c) => c.key === key)!.model;
    applyCommand(s, { type: 'buyVehicle', model });
  }
  expect(s.purchases.map((p) => purchasedVehicle(p).number)).toEqual([
    'C 2',
    'C 3',
    'B 3',
    'B 106',
    'C 10',
  ]);
});
