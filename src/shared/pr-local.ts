function body(half: number, bays = 4) {
  return {
    half,
    centers: Array.from(
      { length: bays },
      (_, i) => (half * (2 * i + 1 - bays)) / bays,
    ),
    lamps: [-half / 2, half / 2],
    vents: [],
    seats: 8 * bays,
    toilet: -1,
  };
}
export const prOpen = {
  prBCi86: { ...body(3.35), name: 'BCi pr 86', length: 9.6, number: '903' },
  prCi86: { ...body(3.2), name: 'Ci pr 86', length: 9.3, number: '1488' },
};
export const prExtra = {
  prCi86b: { ...body(3.2), name: 'Ci pr 86b', length: 9.3, number: '1489' },
  prDi86: { ...body(3.25), name: 'Di pr 86', length: 9.4, number: '2450' },
};
export const prShort = { ...prOpen, ...prExtra };
export const pr84 = {
  prABi84: { ...body(3.95), name: 'ABi pr 84', length: 10.8, number: '401' },
  prCi84: {
    ...body(3.95, 5),
    name: 'Ci pr 84',
    length: 10.8,
    number: '1601',
    lamps: [-2.37, 0, 2.37],
  },
  prDi84: { ...body(3.95), name: 'Di pr 84', length: 10.8, number: '2601' },
};
function variant(name: string, number: string, length: number, bays: number) {
  return { ...body((length - 2.9) / 2, bays), name, number, length };
}
export const prCovered = {
  prBCi86I4: variant('BCi pr 86 · I 4', '981', 9.7, 4),
  prCi86I9: variant('Ci pr 86 · I 9', '1560', 9.3, 4),
};
export const prExtended = {
  prPPost86: {
    ...variant('PPost pr 86', '3678', 10.25, 6),
    seats: 0,
    lamps: [-3, -0.5, 1.3],
  },
  prPwi99: {
    ...variant('Pwi pr 99', '3713', 11, 4),
    seats: 0,
    lamps: [-3.68, -2.14, 0.2],
  },
  prBCi86I1: variant('BCi pr 86 · I 1', '920', 11.1, 5),
  prBCi86I2: variant('BCi pr 86 · I 2', '940', 11.2, 5),
  prBCi86I5: variant('BCi pr 86 · I 5', '961', 10.6, 5),
  prCi86I6: variant('Ci pr 86 · I 6', '1631', 10.7, 5),
  prCi86I7: variant('Ci pr 86 · I 7', '1651', 10.8, 5),
  prDi86I10: {
    ...variant('Di pr 86 · I 10', '2651', 10.8, 4),
    centers: [-2.97, -0.73, 0.73, 2.97],
  },
};
export const prLong = { ...pr84, ...prExtended, ...prCovered };
export const prLongKeys = Object.keys(prLong) as (keyof typeof prLong)[];
export const pr84Keys = Object.keys(pr84) as (keyof typeof pr84)[];
export const pr91 = {
  prABi91: variant('ABi pr 91', '425', 11.25, 4),
  prCi91: { ...variant('Ci pr 91', '1701', 10.9, 4), seats: 40 },
};
export const pr91Keys = Object.keys(pr91) as (keyof typeof pr91)[];
export const prBC91 = {
  prBCi91: variant('BCi pr 91 · Bühnen', '1011', 11, 5),
  prBCi91V: variant('BCi pr 91 · Vorbauten', '1031', 11, 5),
};
export const prBC91Keys = Object.keys(prBC91) as (keyof typeof prBC91)[];
export const prDi91 = {
  prDi91: variant('Di pr 91 · I 8', '2701', 10.8, 4),
  prDi94: { ...variant('Di pr 94 · I 8a', '2731', 10.9, 5), seats: 32 },
};
export const prDi91Keys = Object.keys(prDi91) as (keyof typeof prDi91)[];
export const prAB96 = {
  prABi96M: variant('ABi pr 96 · Bühne und Vorbau', '451', 11.25, 4),
  prABi96V: variant('ABi pr 96 · Vorbauten', '471', 11.25, 4),
};
export const prAB96Keys = Object.keys(prAB96) as (keyof typeof prAB96)[];
export const prRevised = { ...pr91, ...prBC91, ...prDi91 };
export const prFirst83 = {
  prAB83: {
    ...body(4.1, 4),
    name: 'AB pr 83 · I 4',
    number: '501',
    length: 9.7,
  },
  prC83: {
    ...body(4.1, 5),
    name: 'C pr 83 · I 12',
    number: '1801',
    length: 9.7,
  },
};
function compartment(
  name: string,
  number: string,
  bays: number,
  length: number,
  wc: number,
) {
  const half = (length - 1.5) / 2;
  const c = body(half - wc / 2, bays);
  return {
    ...c,
    name,
    number,
    length,
    half,
    centers: c.centers.map((x, i) => x + (i < 2 ? -wc : wc) / 2),
  };
}
export const prNext83 = {
  prAB83I9: compartment('AB pr 83 · I 9', '521', 4, 10.7, 1),
  prBC83: compartment('BC pr 83 · I 11', '881', 5, 10.4, 0),
  prC83I10: compartment('C pr 83 · I 10', '1821', 5, 10.4, 0.7),
};
export const prNextKeys = Object.keys(prNext83) as (keyof typeof prNext83)[];
export const prCompartment91 = {
  prAB91: compartment('AB pr 91 · I 9', '541', 4, 10, 0),
  prBC91Car: compartment('BC pr 91', '891', 5, 10.4, 0),
  prC91: compartment('C pr 91 · I 11', '1841', 5, 9.7, 0),
};
export const prReleased = {
  ...prShort,
  ...prLong,
  ...prRevised,
  ...prAB96,
  ...prFirst83,
  ...prCompartment91,
  ...prNext83,
};
export const prCompartment91Keys = Object.keys(
  prCompartment91,
) as (keyof typeof prCompartment91)[];
export const oldC = compartment(
  'C old 10/13 · Oldenburg',
  '2762',
  7,
  13.7,
  0.76,
);
const prBays = { ...prFirst83, ...prNext83, ...prCompartment91 };
export const prCompartments = { ...prBays, oldC };
export type CompartmentKey = keyof typeof prCompartments;
export const prCompartmentKeys = Object.keys(prBays) as (keyof typeof prBays)[];
export const prCompartment = (key: string): key is CompartmentKey =>
  Object.hasOwn(prCompartments, key);
export function bayRadius(k: CompartmentKey) {
  const xs = prCompartments[k].centers;
  return (xs[1] - xs[0]) / 2;
}
export const prLocal = { ...prReleased, oldC };
export const prVan = (key: string) => key === 'prPwi99' || key === 'prPPost86';
export const prDoorX = (model: string) =>
  model === prLocal.prPwi99.name
    ? 0.84
    : model === prLocal.prPPost86.name
      ? 1.71
      : undefined;

export const prExtraKeys = Object.keys(prExtra) as (keyof typeof prExtra)[];
export type PrLocalKey = keyof typeof prLocal;
export const prLocalKeys = Object.keys(
  prReleased,
) as (keyof typeof prReleased)[];
export const prOpenKeys = Object.keys(prOpen) as (keyof typeof prOpen)[];
export const isPrLocal = (k: string): k is PrLocalKey =>
  Object.hasOwn(prLocal, k);

export const enclosedEnd = (k: string, e: number) =>
  k === 'prCi86b' ||
  Object.hasOwn(prCovered, k) ||
  k === 'prABi96V' ||
  k === 'prBCi91V' ||
  k === 'prBCi86I2' ||
  k === 'prCi86I7' ||
  ((k === 'prBCi86I5' || k === 'prABi96M') && e === 1);
export function prPartition(k: string) {
  if (!isPrLocal(k) || !(k.startsWith('prBCi') || k.startsWith('prABi')))
    return;
  const xs = prLocal[k].centers;
  return (xs[1] + xs[2]) / 2;
}
export function prClass(k: PrLocalKey, x: number): '1' | '2' | '3' | '4' {
  const split = prPartition(k);
  if (k === 'prBC83' || k === 'prBC91Car')
    return x < (prLocal[k].centers[1] + prLocal[k].centers[2]) / 2 ? '2' : '3';
  if (k.startsWith('prAB')) return x < 0 ? '1' : '2';
  if (k.startsWith('prDi')) return '4';
  return split !== undefined && x < split ? '2' : '3';
}
export function numberX(k: PrLocalKey) {
  const { centers } = prLocal[k];
  if (k === 'prAB83I9') return (centers[0] + centers[1]) / 2;
  return (
    prPartition(k) ?? (centers.length === 4 ? 0 : (centers[2] + centers[3]) / 2)
  );
}
