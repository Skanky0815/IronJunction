import { COACH_LIVERIES } from '../rendering/compartment-coach-spec';
import { schwerinNumber } from '../shared/schwerin';
import { rostockNumber, rostockKeys } from '../shared/rostock-tank';
import { bayCovered } from '../shared/bay-covered';
import { bayTankStudies } from '../shared/bay-tanks';
import { bayTankVehicle } from '../test-levels/bay-tank-vehicle';
import { topfTypes } from '../shared/topf';
import { topfVehicle } from '../test-levels/topf-vehicle';
import { regionalKey } from '../shared/t3-regional';
import { saxNStyle, saxNKeys } from '../shared/saxon-n';
import { saxA1Style, a1Keys } from '../shared/saxon-a1';
import { saxA7Style } from '../shared/saxon-a7';
import { saxA10Number, saxA10Keys } from '../shared/saxon-a10';
import { shortWagonKeys, saxA6Style } from '../shared/saxon-a6';
import { saxonTankNumber, saxonTankKeys } from '../shared/saxon-tanks';
import { isBadExpress } from '../shared/bad-express';
import {
  twoAxleCompartments,
  fourAxleCompartments,
} from '../shared/coach-templates';
import { isThreeAxle } from '../shared/three-axle-coaches';
import { isSaxCoach } from '../shared/sax-express';
import { cityLayouts } from '../rendering/t11-layout';
import { p8Keys } from '../shared/p8-geometry';
import { ptlKeys } from '../shared/ptl-geometry';
import { locomotiveFamily } from '../shared/locomotive-families';
import { t18Keys } from '../shared/t18-geometry';
import { earlyModels, g12Keys } from '../shared/g12-family';
import { isBayCoach } from '../shared/bay-express';
import { workVariant } from '../shared/work-wagon-variants';
import { addShortVariants } from './asset-lab-short-setup';
import {
  finishedLocomotive,
  finishedWagon,
} from '../simulation/finished-vehicles';
import { locomotiveClasses } from '../simulation/locomotive-classes';
import type { LocomotiveClass } from '../simulation/locomotive-classes';
import { wagonClasses } from '../simulation/wagon-classes';
import type { WagonClass } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import { wagonVariantOptions } from '../simulation/vehicle-variants';
import type { Vehicle } from '../shared/types';
import { saxonTankPreview } from './saxon-tanks';
import {
  saxonTanks,
  kesselPaints,
  sampleNumber,
} from '../rendering/kessel-plate';
import type { Definition } from './asset-lab-catalogue';
function locoDefinition(base: Vehicle, c: LocomotiveClass): Definition {
  return {
    label: `Lok · ${locomotiveFamily(c.model) ? c.model : c.short}${c.afterPeriod ? ' · nach 1920' : ''}`,
    ...locoObject(c.key),
    prefix: 'L',
    category: 'vehicle',
    vehicle: () => ({
      ...base,
      model: c.model,
      administration: c.administration,
      number: c.number,
      length: c.length,
      weight: c.weight,
      power: c.power,
      tractiveEffort: c.tractiveEffort ?? 0,
      maxSpeed: c.maxSpeed,
      fuel: c.fuel,
      water: c.water,
      sand: c.sand,
    }),
  };
}
function labNumber(c: WagonClass) {
  return (
    bayCovered(c.model)?.number ??
    saxNStyle(c.model)?.number ??
    saxA1Style(c.model)?.number ??
    saxA10Number(c.model, 1) ??
    saxA7Style(c.model)?.number ??
    saxA6Style(c.model)?.number ??
    schwerinNumber(c.key) ??
    rostockNumber(c.key) ??
    saxonTankNumber(c.key, 1) ??
    c.mark
  );
}
function wagonDefinition(c: WagonClass, brakeCab: boolean): Definition {
  const variant = {
    brakeCab,
    livery: c.liveries?.[0] ?? 'standard',
    weathering: 0,
  };
  return {
    label: `Wagen · ${c.mark} · ${c.name}${brakeCab ? (shortWagonKeys.includes(c.key) ? ' · mit offenem Bremserhaus' : ' · mit Bremserhaus') : ''}`,
    prefix: 'V',
    category: 'vehicle',
    ...wagonObject(c.key, brakeCab),
    vehicle: () =>
      wagonVehicle(
        c,
        {
          id: `lab-${c.key}`,
          number: labNumber(c),
          owner: 'Grafikvorschau',
        },
        variant,
      ),
  };
}
export function vehicleCatalogue(base: Vehicle): Record<string, Definition> {
  const result: Record<string, Definition> = {};
  for (const c of locomotiveClasses.filter(finishedLocomotive))
    result[`loco:${c.key}`] = locoDefinition(base, c);
  for (const c of wagonClasses.filter(finishedWagon))
    for (const brakeCab of wagonVariantOptions(c).brakeCab) {
      result[`wagon:${c.key}:${brakeCab ? 'cab' : 'plain'}`] = wagonDefinition(
        c,
        brakeCab,
      );
    }
  addShortVariants(result);
  addKesselVariants(result);
  addRostockTank(result);
  addSaxonTanks(result);
  addPrivateTanks(result);
  return result;
}
function addPrivateTanks(result: Record<string, Definition>) {
  for (const t of bayTankStudies)
    for (const side of ['', ':side'])
      result['wagon:bayp:' + t.id + side] = {
        ...result['wagon:kessel:plain' + side],
        label: t.model + (side ? ' · Seitenansicht' : ''),
        vehicle: () => bayTankVehicle(t),
      };
  for (const t of topfTypes)
    for (const side of ['', ':side']) {
      result['wagon:topf:' + t.id + side] = {
        ...result['wagon:kessel:plain' + side],
        label:
          (t.sheet === '176' ? '' : 'Bayern · ') +
          t.model +
          (side ? ' · Seitenansicht' : ''),
        vehicle: () => topfVehicle(t),
      };
    }
}

function addSaxonTanks(result: Record<string, Definition>) {
  saxonTanks.forEach((tank, index) => {
    for (const side of ['', ':side']) {
      const base =
        result['wagon:kessel:' + (tank.cab ? 'cab' : 'plain') + side];
      result['wagon:saxp:' + index + side] = {
        ...base,
        label:
          'Sachsen · ' +
          tank.name +
          ' · ' +
          tank.number +
          (side ? ' · Seitenansicht' : ''),
        vehicle: () => saxonTankPreview(index),
      };
    }
  });
}
function addRostockTank(result: Record<string, Definition>) {
  for (const key of ['plain', 'cab']) {
    const name = key === 'cab' ? 'wagon:mffepcab:cab' : 'wagon:mffep:plain';
    const base = result[name];
    base.label =
      key === 'cab'
        ? 'Rostock 502 057 P · mit Haus'
        : 'Rostock 502 056 P · ohne Haus';
    result[name + ':side'] = {
      ...base,
      label: base.label + ' · Seite',
      object: { type: 'kessel', variant: 'side' },
    };
  }
}

function addKesselVariants(result: Record<string, Definition>) {
  for (const key of ['plain', 'cab']) {
    const name = 'wagon:kessel:' + key;
    const d = result[name];
    kesselPaints.forEach(({ name: paint }, index) => {
      const painted = {
        ...d,
        label: d.label + ' · ' + paint,
        vehicle: () => ({ ...d.vehicle!(), number: sampleNumber(index) }),
      };
      result[name + ':' + index] = painted;
      result[name + ':' + index + ':side'] = {
        ...painted,
        label: painted.label + ' · Seitenporträt',
        object: { type: 'kessel', variant: 'side' },
      };
    });
    result[name + ':side'] = {
      ...d,
      label: d.label + ' · Seitenporträt',
      object: { type: 'kessel', variant: 'side' },
    };
  }
}

function wagonObject(key: string, cab: boolean): Pick<Definition, 'object'> {
  if (saxA10Keys.includes(key))
    return {
      object: { type: 'ommk', variant: cab ? 'normalCab' : 'normalPlain' },
    };
  if (Object.hasOwn(COACH_LIVERIES, key))
    return { object: { type: 'coach', variant: key } };
  if (isExpressKey(key))
    return { object: { type: 'expressCoach', variant: key + ':model' } };
  if (twoAxleCompartments.includes(key) || fourAxleCompartments.includes(key))
    return {
      object: {
        type: 'cc',
        variant: (key === 'abc4' ? 'abcc' : key) + ':model',
      },
    };
  if (key === 'smlru')
    return {
      object: { type: 'sml', variant: (cab ? 'cab:' : 'plain:') + 'empty' },
    };
  if (key === 'mffe4920' || workVariant(key) || shortWagonKeys.includes(key))
    return { object: { type: 'shortWagon', variant: 'model' } };
  if (['v', 'vcab', 'saxV86', 'saxV87', 'goe16614'].includes(key))
    return { object: { type: 'v', variant: cab ? 'cab' : 'plain' } };
  if (key === 'g')
    return { object: { type: 'g10', variant: cab ? 'closed' : 'plain' } };
  if (a1Keys.includes(key))
    return { object: { type: 'omk', variant: cab ? 'cab' : 'platform' } };
  return simpleWagonObject(key);
}

function simpleWagonObject(key: string): Pick<Definition, 'object'> {
  if (key === 'mffepw3') return { object: { type: 'pw3', variant: 'mffepw3' } };
  if (saxNKeys.includes(key) || key === 'nm276' || key === 'gk372')
    return { object: { type: 'nm', variant: 'model' } };
  if (rostockKeys.includes(key) || saxonTankKeys.includes(key))
    return { object: { type: 'kessel', variant: 'model' } };
  if (key === 'sax241a' || key === 'sax241b')
    return { object: { type: 'pw4', variant: key + ':model' } };
  if (key === 'bay06')
    return { object: { type: 'pw4', variant: 'bay06:model' } };
  if (
    key === 'nm' ||
    key === 'ot' ||
    key === 'kessel' ||
    key === 'pw' ||
    key === 'pw3' ||
    key === 'pwpost'
  )
    return { object: { type: key, variant: 'model' } };
  return {};
}

function locoObject(key: string): Pick<Definition, 'object'> {
  if (key === 't3' || regionalKey(key))
    return { object: { type: 't3', variant: 'model' } };
  if (Object.hasOwn(cityLayouts, key))
    return { object: { type: 't11', variant: 'model' } };
  if (p8Keys.includes(key)) return { object: { type: 'p8', variant: 'model' } };
  if (key === 'p31m') return { object: { type: 'p31', variant: 'model' } };
  if (key === 'p2m') return { object: { type: 'p2', variant: 'model' } };
  if (key === 'g1') return { object: { type: 'g1', variant: 'model' } };
  if (key === 'g2') return { object: { type: 'g2', variant: 'model' } };
  if (key === 'g41') return { object: { type: 'g41', variant: 'model' } };
  if (key === 'g42') return { object: { type: 'g42', variant: 'model' } };
  if (key === 'g43') return { object: { type: 'g43', variant: 'model' } };
  if (key === 'g51') return { object: { type: 'g51', variant: 'model' } };
  if (key === 'g54') return { object: { type: 'g54', variant: 'model' } };
  if (key === 'p1') return { object: { type: 'p1', variant: 'model' } };
  if (key === 's1' || key === 'p31' || key === 'p32' || key === 'p2')
    return { object: { type: key, variant: 'model' } };
  if (key === 's9') return { object: { type: 's9', variant: 'model' } };
  return tankObject(key);
}

function tankObject(key: string): Pick<Definition, 'object'> {
  if (key === 'g34h' || key === 'p35n' || key === 'itv' || key === 'gt44')
    return { object: { type: key, variant: 'model' } };
  if (key === 'vib' || key === 'wt5')
    return { object: { type: key, variant: 'model' } };
  if (key === 'bay55' || key === 'dii' || key === 'r33')
    return { object: { type: key, variant: 'model' } };
  if (key === 'dxi') return { object: { type: 'dxi', variant: 'model' } };
  if (ptlKeys.includes(key))
    return { object: { type: 'ptl', variant: 'model' } };
  if (t18Keys.includes(key))
    return { object: { type: 't18', variant: 'model' } };
  if (key === 't161' || key === 't161el')
    return { object: { type: 't161', variant: 'model' } };
  return tenderObject(key);
}

function tenderObject(key: string): Pick<Definition, 'object'> {
  if (
    key === 's102' ||
    key === 'p6' ||
    key === 'p10' ||
    key === 'p7' ||
    key === 's7' ||
    key === 's2'
  )
    return { object: { type: key, variant: 'model' } };
  if (key === 's5el') return { object: { type: 's51', variant: 'model' } };
  if (key === 's101el' || key === 's101b')
    return { object: { type: 's101', variant: 'model' } };
  if (key === 's3el' || key === 's4el')
    return { object: { type: 's3', variant: 'model' } };
  if (key === 'g3' || key === 'g3-elsass' || key === 'g3-mecklenburg')
    return { object: { type: 'g3', variant: 'model' } };
  if (key === 'g10' || key === 'g10-elsass')
    return { object: { type: 'g10l', variant: 'model' } };
  if (g12Keys.includes(key) || earlyModels.some((k) => k === key))
    return { object: { type: 'g12', variant: 'model' } };
  if (isG81Tender(key)) return { object: { type: 'g81', variant: 'model' } };
  return {};
}

function isG81Tender(key: string) {
  return [
    'g72',
    'g73',
    'g82',
    'g83',
    'g71',
    'g9',
    'g80',
    'g8',
    'g81-elsass',
    'g81-mecklenburg',
  ].includes(key);
}

function isExpressKey(key: string) {
  return (
    isBadExpress(key) ||
    isBayCoach(key) ||
    isThreeAxle(key) ||
    isSaxCoach(key) ||
    [
      'ab4u',
      'ab6u',
      'wl6u',
      'wr4u',
      'wr6u',
      'ciwl1868',
      'ciwl1180',
      'b4u',
      'bc4u',
      'c4u',
    ].includes(key)
  );
}
