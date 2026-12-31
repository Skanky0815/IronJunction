import { dresdenIvAnchors } from './sivt-model';
import { berggeistAnchors } from './svt-model';
import { hartmannXiAnchors } from './xiht-model';
import { werraAnchors } from './t43-model';
import { halleAnchors } from './t42-model';
import { stadtbahnAnchors } from './t41-model';
import { magdeburgAnchors } from './t2-model';
import { brombergAnchors } from './t1-model';
import { omnibusAnchors } from './t0-anchors';
import { t10Pivot } from './t10-gear';
import { wittfeldBody } from './t6-model';
import { t141Lamp, t14LampLift, wannseeLampLift } from './t11-lamps';
import { wannseeBody, wannseePivot } from './t52-model';
import { berlinBody } from './t51-model';
import { cologneFrame, cologneBody } from './t91-model';
import { mainzBody } from './t92-body';
import {
  T15_DROP,
  T15_COAL,
  t15CoalPoint,
  t20CoalPoint,
  T20_COAL,
  cabExtension,
  t141CoalPoint,
  t14CoalPoint,
  T14_COAL,
  citySand,
  cityOffsets,
  cityDrop,
  waterShift,
} from '../shared/t11-geometry';
import { cityTank, twinWindows } from './t11-city-body';
import { point, type Part, type Vec3 } from './modular/assembly';
import {
  cityRunners,
  cityLayouts,
  cityExtension,
  type CityKey,
} from './t11-layout';
import { T11, t11Part } from './t11-spec';
import { box, tube } from './platform-primitives';

function shift(part: Part, dx: number, dz = 0) {
  const { x, y, z } = part.origin;
  return { ...part, origin: point(x + dx, y, z + dz) };
}
function anchorOffset(key: CityKey, id: string, p: Vec3) {
  if (key === 't15') return hagansAnchor(id, p);
  if (key === 't141' || key === 't14') {
    const coal = key === 't141' ? t141CoalPoint : t14CoalPoint;
    if (id === 'coal:fill')
      return point(coal.x + cityOffsets[key].extension, 0, coal.z);
    if (id === 'hatch:coal')
      return point(
        p.x - cabExtension(key),
        0,
        key === 't141' ? t141CoalPoint.z - 0.04 : T14_COAL.top,
      );
    if (/^(lamp|light):1:/.test(id))
      return key === 't141'
        ? point(p.x + t141Lamp.x, p.y, p.z + t141Lamp.lift)
        : { ...p, z: p.z + t14LampLift };
  }
  if (key === 't52' && /^(lamp|light):1:/.test(id))
    return { ...p, z: p.z + wannseeLampLift };
  if (!/^(crew:|door:|coal:|hatch:coal)/.test(id)) return p;
  const dx =
    id === 'hatch:coal'
      ? cabExtension(key)
      : id === 'coal:fill'
        ? cabExtension(key) / 2
        : 0;
  return { ...p, x: p.x - dx, z: p.z - cityDrop(key) };
}
const borsigHinge = point(T20_COAL.front, 0, T20_COAL.top);
function driveAnchor(key: CityKey) {
  const { axles, radius } = cityLayouts[key];
  const drive = key === 't15' || key === 't20' ? 2 : 1;
  return point(axles[drive], 0, radius);
}

export function cityAnchors(key: CityKey, anchors: Record<string, Vec3>) {
  if (key === 'sivt') return dresdenIvAnchors();
  if (key === 'svt') return berggeistAnchors();
  if (key === 'xiht') return hartmannXiAnchors();
  if (key === 't43') return werraAnchors();
  if (key === 't42') return halleAnchors();
  if (key === 't41') return stadtbahnAnchors();
  if (key === 't2') return magdeburgAnchors();
  if (key === 't1') return brombergAnchors();
  if (key === 't0') return omnibusAnchors();
  if (key === 't11') return anchors;
  return standardAnchors(key, anchors);
}
function standardAnchors(
  key: Exclude<CityKey, 't11'>,
  anchors: Record<string, Vec3>,
) {
  const entries = Object.entries(bogieAnchors(key, anchors));
  const layout = cityLayouts[key];
  const d = cityExtension(key);
  const wheels = [...layout.axles, ...cityRunners(key)];
  return Object.fromEntries(
    entries.map(([id, source]) => {
      if (key === 't20' && id === 'coal:fill') return [id, t20CoalPoint];
      if (key === 't20' && id === 'hatch:coal') return [id, borsigHinge];
      const p = anchorOffset(key, id, source);
      if (id.startsWith('wheel:'))
        return [id, { ...p, x: wheels[Number(id.split(':')[1])] }];
      const chimney = key === 't93' ? 3.4 : cityLayouts[key].chimney;
      if (id === 'sand:fill') return [id, { ...citySand[key] }];
      if (id.includes('water:'))
        return [
          id,
          { ...p, x: p.x + waterShift(key), z: p.z + cityOffsets[key].water },
        ];
      if (/^(crew:|door:)/.test(id) && id !== 'crew:bunker-rear')
        return [id, { ...p, x: p.x - cityOffsets[key].cab }];
      if (id === 'smoke:chimney') return [id, point(chimney, 0, layout.height)];
      if (id === 'motion:drive-axle') return [id, driveAnchor(key)];
      return [id, { ...p, x: p.x + (p.x < -1.4 ? -d : p.x > 3.1 ? d : 0) }];
    }),
  );
}
function extend(part: Part, xAt: (x: number) => number): Part {
  const move = (p: Vec3) => ({ ...p, x: xAt(p.x) });
  return {
    ...part,
    shapes: part.shapes.map((s) => {
      if (s.kind === 'surface') return { ...s, points: s.points.map(move) };
      if (s.kind === 'tube')
        return { ...s, from: move(s.from), to: move(s.to) };
      const from = move(s.from);
      return {
        ...s,
        from,
        size: { ...s.size, x: xAt(s.from.x + s.size.x) - from.x },
      };
    }),
  };
}
function mapFrameX(key: CityKey, d: number, lead: number) {
  return (x: number, arch = false) => {
    if (
      key !== 't51' &&
      key !== 't52' &&
      key !== 't12' &&
      Math.abs(x - T11.cabFront) < 1e-6
    )
      return -1.88;
    if (x < -1.4) return x - d;
    if (arch && x > 2.9 && x <= 4.2) return x + lead;
    return x > 3.2 ? x + d : x;
  };
}
function ownFrame(key: CityKey, id: string) {
  if (key === 't6') return /^t11:(frame|running-board|front-apron)/.test(id);
  return (key === 't51' || key === 't52') && id === 't11:frame';
}
const separateFrame = (key: CityKey) =>
  key === 'sivt' ||
  key === 'svt' ||
  key === 'xiht' ||
  key === 't43' ||
  key === 't42' ||
  key === 't41' ||
  key === 't2' ||
  key === 't1' ||
  key === 't20' ||
  key === 't16' ||
  key === 't15' ||
  key === 't141' ||
  key === 't14' ||
  key === 't10';
export function cityFrame(key: CityKey, parts: Part[]) {
  if (key === 't11') return parts;
  if (key === 't8' || key === 't7' || separateFrame(key)) return parts;
  const d = cityExtension(key),
    lead = cityLayouts[key].leadingAxle - T11.leadingAxle;
  const frameX = mapFrameX(key, d, lead);
  return parts.map((part) => {
    if (ownFrame(key, part.id)) return part;
    if (key === 't91') {
      const q = cologneFrame(part);
      if (q) return q;
    }
    if (key === 't92' && /^t11:(leading-guard|rear-reservoir):/.test(part.id))
      return part;
    if (part.id.startsWith('t11:buffer-beam'))
      return shift(part, Math.sign(part.origin.x) * d);
    if (part.id.startsWith('t11:steps'))
      return shift(part, -cityOffsets[key].cab, -cityDrop(key));
    if (key === 't93' && part.id.startsWith('t11:running-board:1:'))
      return shift(
        extend(part, (x) => (x < 0 ? -1.88 : x)),
        0,
        0.395,
      );
    if (key === 't12' && part.id === 't11:rear-cab-box')
      return extend(part, (x) => Math.min(x - d, -4.18));
    if (part.id === 't11:rail-guards') return shift(part, lead);
    return extend(part, (x) => frameX(x, part.id === 't11:frame'));
  });
}
export function cityHatches(key: CityKey, parts: Part[]) {
  if (key === 't11') return parts;
  return parts.map((p) => {
    if (p.id === 't11:hatch:sand:front')
      return key === 't15' ? shift(p, 0.51, -0.495 - T15_DROP) : p;
    if (
      ((key === 't15' || key === 't20') && p.id === 't11:hatch:coal') ||
      p.id.startsWith('t11:hatch:coal:')
    )
      return p;
    if (p.id === 't11:hatch:coal')
      return shift(p, -cityExtension(key), -cityDrop(key));
    if (p.id.startsWith('t11:hatch:water'))
      return shift(p, waterShift(key), cityOffsets[key].water);
    if (key === 't8' || key === 't7' || separateFrame(key))
      return shift(
        p,
        citySand[key].x - 0.225,
        citySand[key].z - 0.045 - 3.53 - T11.boilerLift,
      );
    if (key === 't6')
      return shift(p, -0.33, 2.52 - T11.boilerZ - T11.boilerLift);
    if (key === 't91')
      return shift(p, citySand.t91.x - citySand.t92.x, -0.6425);
    if (key === 't51' || key === 't52')
      return shift(p, citySand[key].x - citySand.t92.x, -0.6625);
    if (key === 't92') return shift(p, 0, -0.6425);
    return key === 't93' ? shift(p, -1.165, -0.25) : shift(p, -1.555, -0.17);
  });
}
export function cityBody(key: CityKey, parts: Part[]) {
  if (key === 't11') return parts;
  const d = cityExtension(key);
  if (key === 't6') return wittfeldBody(parts);
  if (key === 't52') return wannseeBody(parts);
  if (key === 't51') return berlinBody(parts);
  if (key === 't91') return cologneBody(parts, extend);
  return parts.map((p) => {
    const side = p.id.endsWith(':-1') ? -1 : 1;
    if (p.id.startsWith('t11:cab-side'))
      return shift(twinWindows(side, key === 't12'), key === 't12' ? -0.4 : 0);
    const mainz = key === 't92' ? mainzBody(p, side) : undefined;
    if (mainz) return mainz;
    if (p.id.startsWith('t11:water-tank')) return cityTank(side, key === 't12');
    if (p.id.startsWith('t11:water-neck'))
      return shift(p, waterShift(key), cityOffsets[key].water);
    if (p.id === 't11:smokebox-side-box:left')
      return shift(p, key === 't93' ? -0.55 : -0.32, key === 't12' ? -0.25 : 0);
    if (p.id === 't11:air-pump')
      return key === 't93' ? shift(p, -0.47) : shift(p, -2.19, -0.16);
    const detail = key === 't12' ? t12Detail(p) : t93Detail(p);
    if (detail) return detail;
    if (/^t11:(cab-|ventilator|coal-|bunker-|lamp:-1)/.test(p.id))
      return shift(p, -d);
    if (/^t11:(lamp:1|smokebox-door)/.test(p.id)) return shift(p, d);
    if (p.id === 't11:smokebox') return smokeChamber(key);

    return p;
  });
}
function smokeChamber(key: CityKey) {
  const hot = key === 't12',
    radius = hot ? 0.88 : 0.73;
  const rear = hot ? 3.15 : 2.95,
    front = 4.5 + cityExtension(key);
  const axis = (x: number) => point(x, 0, 2.5);
  return t11Part('smokebox', [
    tube(axis(rear), axis(front), radius, T11.black),
    ...[rear, front - 0.05].map((x) =>
      tube(axis(x), axis(x + 0.05), radius + 0.018, T11.black),
    ),
    box(rear, -0.48, 1.45, front - rear - 0.07, 0.96, 0.78, T11.black),
  ]);
}

function t93Detail(p: Part) {
  if (p.id.startsWith('t11:cab-'))
    return extend(p, (x) => (x < -3.85 ? x + 0.245 : x - 0.38));
  if (p.id === 't11:chimney')
    return shift(p, -0.6, 4.2 - cityLayouts.t11.height);
  if (p.id === 't11:steam-dome') return shift(p, -1.48, -0.15);
  if (p.id === 't11:sand-box') return shift(p, -1.165, -0.25);
  if (p.id === 't11:safety-valves') return shift(p, -0.43, -0.2);
  if (p.id === 't11:boiler')
    return shift(
      extend(p, (x) => (x < -1.35 ? x - 0.38 : x > 3.45 ? 2.96 : x)),
      0,
      -0.2025,
    );
  if (p.id === 't11:smokebox-door') return shift(p, -0.245, -0.2025);
}

function t12Valves() {
  return t11Part(
    'safety-valves',
    [-0.14, 0.14].map((y) =>
      tube(point(-1.9, y, 3.12), point(-1.9, y, 3.94), 0.048, T11.green),
    ),
  );
}

function t12Detail(p: Part) {
  const layout = cityLayouts.t12;
  const dz = layout.boilerZ - T11.boilerLift - T11.boilerZ;
  if (p.id.startsWith('t11:cab-'))
    return extend(p, (x) => x - (x < -3.85 ? cityExtension('t12') : 0.78));
  if (p.id.startsWith('t11:ventilator')) return shift(p, -0.54);
  if (p.id === 't11:boiler')
    return shift(
      extend(p, (x) => (x < -1.35 ? x - 0.78 : x)),
      0,
      dz,
    );
  if (p.id === 't11:smokebox-door') return shift(p, cityExtension('t12'), dz);
  if (p.id === 't11:steam-dome') return shift(p, -0.2, -0.16);
  if (p.id === 't11:sand-box') return shift(p, -1.555, -0.17);
  if (p.id === 't11:safety-valves') return t12Valves();
  if (p.id === 't11:chimney') return t12Chimney();
}
function t12Chimney() {
  const at = (z: number) => point(cityLayouts.t12.chimney, 0, z);
  return t11Part('chimney', [
    tube(at(3.3), at(3.42), 0.25, T11.black),
    tube(at(3.42), at(3.49), 0.208, T11.black),
    tube(at(3.49), at(4.17), 0.183, T11.black),
    tube(at(4.17), at(cityLayouts.t12.height), 0.219, T11.black),
  ]);
}

function bogieAnchors(key: CityKey, anchors: Record<string, Vec3>) {
  if (key === 't15')
    anchors = {
      ...anchors,
      'bogie:rear': point(cityLayouts.t15.pivot, 0, 0.6),
    };
  if (key === 't10') anchors = { ...anchors, 'bogie:front': t10Pivot };
  if (key === 't52') anchors = { ...anchors, 'bogie:front': wannseePivot };
  return anchors;
}

function hagansAnchor(id: string, p: Vec3) {
  const d = cityOffsets.t15.extension;
  if (id === 'coal:fill') return point(t15CoalPoint.x + d, 0, t15CoalPoint.z);
  if (id === 'hatch:coal')
    return point(T15_COAL.rear + d, 0, T15_COAL.top - T15_DROP);
  if (id === 'crew:bunker-rear') return point(-5.61 + d, 0, 2.5 - T15_DROP);
  if (/^(crew|door):/.test(id)) return { ...p, z: p.z - T15_DROP };
  return p;
}
