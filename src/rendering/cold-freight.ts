import { point as p, type Part } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { freightCrate, CRATE_SIZES } from './luggage-crate';

export function churn(x: number, y: number) {
  const at = (z: number) => p(x, y, z);
  return [
    tube(at(0), at(0.68), 0.19, 0x909b98),
    tube(at(0.68), at(0.81), 0.128, 0xb7bbb0),
    ...[0.04, 0.61, 0.8].map((z) =>
      tube(at(z), at(z + 0.045), z > 0.7 ? 0.15 : 0.201, 0x636e6b),
    ),
    ...[-1, 1].map((s) =>
      tube(
        p(x + s * 0.18, y, 0.48),
        p(x + s * 0.235, y, 0.64),
        0.022,
        0x484f4d,
      ),
    ),
  ];
}
function milkCase(x: number, y: number, z: number) {
  return [
    box(x, y, z, 0.58, 0.47, 0.21, 0x98724a, 'cargoWood'),
    ...[-0.005, 0.46].map((b) =>
      box(x, y + b, z + 0.135, 0.58, 0.018, 0.048, 0x5c432e),
    ),
    ...[0.08, 0.22, 0.36, 0.5].flatMap((a) =>
      [0.09, 0.235, 0.38].flatMap((b) => bottle(x + a, y + b, z)),
    ),
  ];
}

function bottle(x: number, y: number, z: number) {
  const ring = (r: number, h: number) =>
    Array.from({ length: 8 }, (_, i) => {
      const a = (i * Math.PI) / 4;
      return p(x + r * Math.cos(a), y + r * Math.sin(a), z + h);
    });
  const base = ring(0.054, 0.21),
    shoulder = ring(0.054, 0.278),
    cap = ring(0.029, 0.36);
  return [
    ...base.flatMap((v, i) => {
      const j = (i + 1) % base.length;
      return [
        surface([v, base[j], shoulder[j], shoulder[i]], 0xf5ebd7),
        surface([shoulder[i], shoulder[j], cap[j], cap[i]], 0xc0c7be),
      ];
    }),
    surface(cap, 0x858e89),
  ];
}
function cheese(x: number, y: number) {
  return [
    ...[0, 0.42].flatMap((z) => freightCrate(x, y, z, CRATE_SIZES.small)),
    ...[0.84, 1].flatMap((z) => wheel(x + 0.3, y + 0.225, z)),
  ];
}

function wheel(x: number, y: number, z: number) {
  return [
    tube(p(x, y, z), p(x, y, z + 0.16), 0.218, 0xdfa039),
    tube(p(x, y, z + 0.06), p(x, y, z + 0.1), 0.222, 0x9b4426),
  ];
}

export type Dairy = 'Rohmilch' | 'Trinkmilch' | 'Käse';

export function isDairy(c: string): c is Dairy {
  return c === 'Rohmilch' || c === 'Trinkmilch' || c === 'Käse';
}

export function dairyUnit(c: Dairy, x = 0, y = 0) {
  if (c === 'Rohmilch') return churn(x, y);
  if (c === 'Trinkmilch') return milkCase(x - 0.29, y - 0.235, 0);
  return wheel(x, y, 0);
}

function meat(y: number) {
  return [
    tube(p(-1.04, y, 1.69), p(1.04, y, 1.69), 0.036, 0x4c4940),
    ...[-1, 1].map((s) => tube(p(s, y, 0), p(s, y, 1.69), 0.035, 0x45473c)),
    ...[-0.69, -0.23, 0.23, 0.69].flatMap((x) => {
      const at = (z: number) => p(x, y, z);
      return [
        tube(at(1.4), at(1.69), 0.018, 0x64645b),
        tube(at(0.77), at(1.46), 0.095, 0xdfb699),
        tube(at(0.46), at(1.14), 0.182, 0x983f33),
        tube(at(0.53), at(0.75), 0.19, 0xb75c47),
      ];
    }),
  ];
}
function goods(cargo: string, y: number) {
  if (cargo === 'Rohmilch')
    return [-0.7, -0.235, 0.235, 0.7].flatMap((x) => [
      ...churn(x, y),
      ...churn(x, y * 0.49),
    ]);
  if (cargo === 'Fleisch') return meat(y);
  if (cargo === 'Käse')
    return [-0.93, -0.3, 0.33].flatMap((x) => cheese(x, y - 0.225));
  if (cargo === 'Trinkmilch')
    return [-0.91, -0.29, 0.33].flatMap((x) =>
      [0, 0.36, 0.72].flatMap((z) => milkCase(x, y - 0.235, z)),
    );
  return [];
}
export function coldFreight(cargo: string): Part[] {
  return [-1, 1].map((s) => ({
    id: 'nm:cargo:' + cargo + ':' + s,
    parent: 'nm',
    origin: p(0, 0, 1.3),
    shapes: goods(cargo, s * 0.89),
  }));
}
