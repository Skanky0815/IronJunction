import {
  pr91Keys,
  prBC91Keys,
  prDi91Keys,
  prAB96Keys,
  prNextKeys,
  prCompartment91Keys,
  prExtraKeys,
  prOpenKeys,
  prLongKeys,
  pr84Keys,
} from '../../shared/pr-local';
import { ccPreview } from '../../review/bcc-preview';
import { prPreview } from '../../review/pr-local';
import { badenTrain } from '../../review/baden-local';
import { earlyCars } from '../../shared/wue-early';
import { previewCity } from '../../review/city-comparison';
import {
  americanCars,
  swabianModels,
  newSwabianCars,
  olderSwabianCars,
} from '../../shared/bay-local-spec';
import { loadKind, wagonVehicle } from '../../simulation/wagon-vehicles';
import { wagonClasses } from '../../simulation/wagon-classes';
import {
  levelNetwork,
  levelState,
  parked,
  straight,
  type TestLevel,
} from '../kit';
export const level: TestLevel = {
  id: 'wue08',
  title: {
    name: 'Württembergische Zweiachser',
    kind: 'T 9 · Ci wü 05 · Di wü 08',
  },
  build: () => scene(consist(newSwabianCars), 'T 9 mit Ci und Di'),
};
export const levels = (): TestLevel[] => [...comparisonLevels];
const comparisonLevels: TestLevel[] = [
  {
    id: 'pr-cc12',
    title: {
      name: 'Preußische CC von 1912 und 1913',
      kind: 'Ib 4a II und III mit CC pr 06 zum Vergleich',
    },
    build: () =>
      scene(
        [
          previewCity('t11'),
          { ...ccPreview('cc12'), facing: 1 as const },
          { ...ccPreview('cc12a'), facing: -1 as const },
          ccPreview('cc06'),
        ],
        'T 11 mit CC pr 12, CC pr 12a und CC pr 06',
        'preussen',
      ),
  },
  {
    id: 'pr-cc04',
    title: {
      name: 'Preußische CC',
      kind: 'Ib 4 und Ib 4a mit D.I.23 zum Vergleich',
    },
    build: () =>
      scene(
        [
          previewCity('t11'),
          ccPreview('cc04'),
          ccPreview('cc06'),
          ccPreview('cc'),
        ],
        'T 11 mit CC pr 04, CC pr 06 und CC pr 02',
        'preussen',
      ),
  },
  {
    id: 'pr-bcc',
    title: {
      name: 'Preußische BCC',
      kind: 'Ib 3 und Ib 3a mit CC zum Vergleich',
    },
    build: () =>
      scene(
        [
          previewCity('t11'),
          ccPreview('bcc05'),
          ccPreview('bcc07'),
          ccPreview('cc'),
        ],
        'T 11 mit BCC von 1905 und 1907 und CC',
        'preussen',
      ),
  },
  {
    id: 'pr-personenzug91',
    title: {
      name: 'Preußischer Personenzug',
      kind: 'T 11 · Pwi pr 99 · AB, BC und C pr 91',
    },
    build: () =>
      scene(
        [
          previewCity('t11'),
          prPreview('prPwi99'),
          ...prCompartment91Keys.map(prPreview),
        ],
        'T 11 mit Gepäck- und Abteilwagen',
        'preussen',
      ),
  },
  {
    id: 'pr-abteil91',
    title: {
      name: 'Preußische Abteilwagen von 1891',
      kind: 'AB, BC und C · zweite Serie',
    },
    build: () =>
      scene(
        [
          previewCity('t93'),
          prPreview('prAB83I9'),
          ...prCompartment91Keys.map(prPreview),
          prPreview('prC83I10'),
        ],
        'T 9.3 mit Abteilwagen von 1891',
        'preussen',
      ),
  },
  {
    id: 'pr-abteil83b',
    title: {
      name: 'Lange preußische Abteilwagen',
      kind: 'Blatt I 9, I 11 und I 10',
    },
    build: () =>
      scene(
        [
          previewCity('t93'),
          prPreview('prAB83'),
          ...prNextKeys.map(prPreview),
          prPreview('prC83'),
        ],
        'T 9.3 mit AB, BC und C',
        'preussen',
      ),
  },
  {
    id: 'pr-abteil83',
    title: {
      name: 'Preußische Abteilwagen von 1883',
      kind: 'AB und C · Blatt I 4 und I 12',
    },
    build: () =>
      scene(
        [
          previewCity('t93'),
          prPreview('prABi96M'),
          prPreview('prABi96V'),
          prPreview('prAB83'),
          prPreview('prC83'),
          prPreview('prPwi99'),
        ],
        'T 9.3 mit AB und C',
        'preussen',
      ),
  },
  {
    id: 'pr-ab96',
    title: {
      name: 'Preußische ABi von 1896',
      kind: 'I. und II. Klasse · Blatt I 1',
    },
    build: () =>
      scene(
        [
          previewCity('t93'),
          prPreview('prDi94'),
          prPreview('prABi91'),
          ...prAB96Keys.map(prPreview),
          prPreview('prDi91'),
        ],
        'T 9.3 mit ABi und Di',
        'preussen',
      ),
  },
  {
    id: 'pr-di91',
    title: {
      name: 'Preußische Di von 1891 und 1894',
      kind: 'IV. Klasse · Blatt I 8 und I 8a',
    },
    build: () =>
      scene(
        [
          previewCity('t93'),
          prPreview('prBCi91V'),
          prPreview('prBCi91'),
          ...prDi91Keys.map(prPreview),
          prPreview('prDi84'),
        ],
        'T 9.3 mit beiden BCi und drei Di',
        'preussen',
      ),
  },
  {
    id: 'pr-bc91',
    title: {
      name: 'Preußische BCi von 1891',
      kind: 'Blatt I 4 · Bühnen und Vorbauten',
    },
    build: () =>
      scene(
        [
          previewCity('t93'),
          prPreview('prPwi99'),
          prPreview('prABi91'),
          ...prBC91Keys.map(prPreview),
          prPreview('prCi91'),
        ],
        'T 9.3 mit beiden BCi',
        'preussen',
      ),
  },
  {
    id: 'pr-91',
    title: {
      name: 'Preußische Nebenbahnwagen von 1891',
      kind: 'ABi und Ci · Vergleich mit 1884',
    },
    build: () =>
      scene(
        [
          previewCity('t93'),
          prPreview('prPwi99'),
          prPreview('prABi84'),
          ...pr91Keys.map(prPreview),
          prPreview('prCi84'),
        ],
        'T 9.3 mit ABi und Ci',
        'preussen',
      ),
  },
  {
    id: 'pr-serien',
    title: {
      name: 'Preußische Nebenbahnwagen',
      kind: 'Personenwagen · PPost 3678 · Pwi 3713',
    },
    build: () =>
      scene(
        [
          previewCity('t93'),
          ...[...prOpenKeys, ...prExtraKeys, ...prLongKeys].map(prPreview),
        ],
        'T 9.3 mit allen Nebenbahnwagen',
        'preussen',
      ),
  },
  {
    id: 'pr-84',
    title: {
      name: 'Preußische Nebenbahnwagen im Längenvergleich',
      kind: 'T 9.3 · Ci pr 86b · ABi pr 84 · Ci pr 84 · Di pr 84 · Di pr 86',
    },
    build: () =>
      scene(
        [
          previewCity('t93'),
          prPreview('prCi86b'),
          ...pr84Keys.map(prPreview),
          prPreview('prDi86'),
        ],
        'T 9.3 mit kurzen und langen Nebenbahnwagen',
        'preussen',
      ),
  },
  {
    id: 'pr-86b',
    title: {
      name: 'Preußische Nebenbahnwagen · Vorbauten und offene Bühnen',
      kind: 'T 9.3 · Ci pr 86b · Di pr 86',
    },
    build: () =>
      scene(
        [previewCity('t93'), ...prExtraKeys.map(prPreview)],
        'T 9.3 mit Ci und Di',
        'preussen',
      ),
  },
  {
    id: 'pr-86',
    title: {
      name: 'Preußische Nebenbahnwagen',
      kind: 'T 9.3 · BCi pr 86 · Ci pr 86',
    },
    build: () =>
      scene(
        [previewCity('t93'), ...prOpenKeys.map(prPreview)],
        'T 9.3 mit BCi und Ci',
        'preussen',
      ),
  },
  {
    id: 'bad-11',
    title: {
      name: 'Badische Durchgangswagen von 1911',
      kind: 'VI c · BCi bad 11 · Di bad 11',
    },
    build: () => scene(badenTrain(true), 'VI c mit BCi und Di', 'baden'),
  },
  {
    id: 'bad-lokal',
    title: {
      name: 'Badische Durchgangswagen',
      kind: 'VI c · Bi bad 12 · Ci bad 01',
    },
    build: () => scene(badenTrain(), 'VI c mit Bi und Ci', 'baden'),
  },
  {
    id: 'wue-abc',
    title: {
      name: 'Württembergische Amerikaner',
      kind: 'T 9 · Litera A, B und C',
    },
    build: () => scene(consist(earlyCars), 'T 9 mit Litera A, B und C'),
  },
  {
    id: 'wue99',
    title: {
      name: 'Württembergische Vierachser',
      kind: 'T 9 · GEP 13 · BC 39 · C4 72',
    },
    build: () =>
      scene(
        consist({ wueGep: swabianModels.wueGep, ...americanCars }),
        'T 9 mit GEP 13, BC 39 und C4 72',
      ),
  },
  {
    id: 'wue-alt',
    title: {
      name: 'Württembergische Doppelfensterwagen',
      kind: 'T 9 · E und E4',
    },
    build: () => scene(consist(olderSwabianCars), 'T 9 mit E und E4'),
  },
];
function scene(
  cars: ReturnType<typeof consist>,
  name: string,
  id = 'wuerttemberg',
) {
  const length = Math.max(54, cars.reduce((sum, c) => sum + c.length, 0) + 10);
  const start = { x: 0, y: 0 },
    end = { x: length, y: 0 };
  const net = levelNetwork({ start, end }, [
    {
      id: 'probe',
      name: 'Abnahmegleis',
      from: 'start',
      to: 'end',
      shuntOnly: true,
      segments: straight(start, end),
    },
  ]);

  const train = parked(
    id,
    cars.map((c) => c.id),
    'probe',
    (length + cars.reduce((n, c) => n + c.length, 0)) / 2,
    name,
  );
  const state = levelState(net, cars, [train]);
  state.paused = true;
  return state;
}
function consist(models: Record<string, { number: string }>) {
  return [
    previewCity('t9w'),
    ...Object.entries(models).map(([id, c]) => {
      const spec = wagonClasses.find((w) => w.key === id)!;
      const number = spec.mark + ' ' + c.number;
      return {
        ...wagonVehicle(spec, { id, number, owner: 'K.W.St.E.' }),
        kind: loadKind(spec),
      };
    }),
  ];
}
