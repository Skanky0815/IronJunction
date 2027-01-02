import { mffeLoad } from './mffe-load';
import { industrialKind } from './industrial-load';
import { coveredLoad } from './covered-cargo';
import { point, project, transform } from './modular/assembly';
import { flatWagonSpec } from './flat-wagon-spec';
import {
  FLAT_WAGON_VARIANTS,
  bay310LoadKeys,
  bay310Loads,
} from '../shared/flat-wagon-variants';
import type { Vehicle } from '../shared/types';
import { cargoSpec } from '../simulation/wagon-classes';
import type { FlatWagonVariant, FlatWagonLoad } from './flat-wagon-spec';
export function flatWagonVariant(v: Pick<Vehicle, 'model'>) {
  return (
    (Object.keys(FLAT_WAGON_VARIANTS) as FlatWagonVariant[]).find(
      (key) => FLAT_WAGON_VARIANTS[key].model === v.model,
    ) ?? null
  );
}
export const isFlatWagonVehicle = (v: Pick<Vehicle, 'model' | 'kind'>) =>
  v.kind === 'wagon' && flatWagonVariant(v) !== null;
export function flatWagonLoad(
  v: Pick<Vehicle, 'model' | 'load' | 'cargo'>,
): FlatWagonLoad {
  if (v.load <= 0) return 'empty';
  const kind = industrialKind(v.cargo);
  const variant = flatWagonVariant(v);
  if (
    kind &&
    (variant === 'a11' || (kind !== 'rails' && variant?.startsWith('iid5')))
  )
    return kind;
  if (variant?.startsWith('mffe'))
    return mffeLoad(v, variant.startsWith('mffen'));
  if (variant && /^(bay258|elgm|sax(316|322|349))/.test(variant))
    return coveredLoad(v);
  if (variant?.startsWith('bay301'))
    return v.cargo === 'Vieh' ? 'cattle' : 'empty';
  if (variant?.startsWith('sax484') && v.cargo === 'Koks')
    return { bulk: 'coke', fill: Math.min(1, v.load / 10) };
  if (variant?.startsWith('eloqr') && v.cargo === 'Kohle')
    return { bulk: 'coal', fill: Math.min(1, v.load / 10) };
  return openLoad(v, variant);
}
function openLoad(
  v: Pick<Vehicle, 'model' | 'load' | 'cargo'>,
  variant: ReturnType<typeof flatWagonVariant>,
): FlatWagonLoad {
  if (variant && /^(sax416|sax447|sax484|seg|bay309|bay31)/.test(variant)) {
    const bulk = bay310LoadKeys.find((key) => bay310Loads[key] === v.cargo);
    if (!bulk) return 'empty';
    const spec = cargoSpec(v.model, bay310Loads[bulk]);
    if (!spec) return 'empty';
    const fill = Math.min(1, Math.round((v.load / spec.amount) * 20) / 20);
    return fill > 0 ? { bulk, fill } : 'empty';
  }
  return timberLoad(v);
}
function timberLoad(
  v: Pick<Vehicle, 'model' | 'load' | 'cargo'>,
): FlatWagonLoad {
  const logs = /rundholz/i.test(v.cargo);
  if (!logs && !/schnittholz|bretter/i.test(v.cargo)) return 'empty';
  const spec = cargoSpec(v.model, logs ? 'Rundholz' : 'Schnittholz');
  const low = !!spec && v.load < spec.amount * 0.75;
  if (logs) return low ? 'logs-low' : 'logs';
  return low ? 'boards-low' : 'boards';
}

function wagonHeight(spec: ReturnType<typeof flatWagonSpec>) {
  if (spec.variant.startsWith('eloqr')) return 2.3;
  if (spec.variant.startsWith('mffe')) return spec.cab ? 4.35 : 3.65;
  if (spec.variant.startsWith('bay258')) return spec.cab ? 4.255 : 3.437;
  if (spec.variant.startsWith('bay301')) return spec.cab ? 3.86 : 3.2;
  if (spec.el) return spec.cab ? 4.07 : 3.432;
  if (/^sax(316|322)-cab$/.test(spec.variant)) return 4.17;
  if (/^sax(316|322|349)/.test(spec.variant)) return 3.56;
  if (spec.variant.startsWith('sax416')) return spec.cab ? 3.06 : 2.55;
  if (spec.variant.startsWith('sax484')) return 2.81;
  if (spec.variant.startsWith('sax447')) return spec.cab ? 2.45 : 2.21;
  if (spec.variant === 'bay349') return 2.75;
  if (spec.threeAxle) return 2.866;
  if (spec.variant.startsWith('seg')) return spec.cab ? 3.15 : 2.06;
  if (spec.gable) return 3.26;
  if (spec.ostbahn) return spec.cab ? 3.2 : 2;
  if (spec.bavarian) return 3.302;
  if (spec.bayCab) return 3.247;
  return spec.variant === 'sax15' ? 3.195 : 3.15;
}
export function flatWagonBounds(
  v: Pick<Vehicle, 'model' | 'length'>,
  angle: number,
) {
  const spec = flatWagonSpec(flatWagonVariant(v)!);
  const halfWidth = spec.halfWidth + 0.17;
  const corners = [-v.length / 2, v.length / 2].flatMap((x) =>
    [-halfWidth, halfWidth].flatMap((y) =>
      [0, wagonHeight(spec)].map((z) =>
        project(transform(point(x, y, z), point(), angle)),
      ),
    ),
  );
  return {
    left: Math.min(...corners.map((p) => p.x)),
    right: Math.max(...corners.map((p) => p.x)),
    top: Math.min(...corners.map((p) => p.y)),
    bottom: Math.max(...corners.map((p) => p.y)),
  };
}
export function containsFlatWagon(
  v: Vehicle,
  pose: { x: number; y: number; angle: number },
  p: { x: number; y: number },
  padding: number,
) {
  const b = flatWagonBounds(v, pose.angle);
  return (
    p.x >= pose.x + b.left - padding &&
    p.x <= pose.x + b.right + padding &&
    p.y >= pose.y + b.top - padding &&
    p.y <= pose.y + b.bottom + padding
  );
}
