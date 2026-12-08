import { g81Wheel } from './g81-wheel';
import { p8Bogie } from './p8-chassis-components';
import { railGuards } from './p8-leading-bogie';
import { point, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { S9, s9Part } from './s9-spec';

export function s9Wheels(
  xs: number[],
  radius: number,
  options: { driven?: boolean; parent?: string; spokes?: number },
  rotation = 0,
): Part[] {
  const parent = `s9:${options.parent ?? 'engine'}`;
  return xs.flatMap((x) =>
    [-1, 1].flatMap((side) =>
      g81Wheel(
        x,
        radius,
        side,
        !!options.driven,
        rotation,
        true,
        options.spokes ?? 10,
      ).map((p) => ({
        ...p,
        id: p.id.replace('g81:', `${parent}:`),
        parent,
      })),
    ),
  );
}

export function s9Axles(
  id: string,
  xs: number[],
  radius: number,
  parent = 'engine',
) {
  return s9Part(
    id,
    xs.map((x) =>
      tube(point(x, -0.85, radius), point(x, 0.85, radius), 0.085, S9.darkRed),
    ),
    parent,
  );
}

export function s9LeadingBogie(rotation = 0): Part[] {
  const axles = S9.leading.map((x) => x - S9.leadingCenter);
  return [
    {
      id: 's9:leading',
      parent: 's9:engine',
      origin: point(S9.leadingCenter),
      drive: 'leadingYaw',
      shapes: [],
      anchors: { pivot: point(0, 0, 1.16) },
    },
    s9Part('leading-frame', p8Bogie(0, 2.2), 'leading'),
    s9Part('leading-rail-guards', railGuards(), 'leading'),
    s9Axles('leading-axles', axles, 0.5, 'leading'),
    s9Part(
      'leading-pivot',
      [tube(point(0, 0, 0.76), point(0, 0, 1.44), 0.13, S9.red)],
      'leading',
    ),
    ...s9Wheels(axles, 0.5, { parent: 'leading' }, rotation),
  ];
}

export function s9TrailingAxle(rotation = 0): Part[] {
  const x = S9.trailing,
    r = S9.trailingRadius;
  return [
    s9Axles('trailing-axle', [x], r),
    s9Part(
      'trailing-boxes',
      [-1, 1].flatMap((s) => [
        box(x - 0.2, s * 1.0 - 0.08, r - 0.22, 0.4, 0.16, 0.44, S9.red),
        box(x - 0.55, s * 1.0 - 0.06, r + 0.22, 1.1, 0.12, 0.05, S9.darkRed),
      ]),
    ),
    ...s9Wheels([x], r, { spokes: 12 }, rotation),
  ];
}

export function s9TenderBogies(rotation = 0): Part[] {
  return S9.tenderBogieCenters.flatMap((center, i) => {
    const name = i === 0 ? 'rear' : 'front',
      id = `tender-bogie:${name}`;
    const axles = S9.tenderAxles.slice(i * 2, i * 2 + 2).map((x) => x - center);
    return [
      {
        id: `s9:${id}`,
        parent: 's9:tender',
        origin: point(center),
        drive: i === 0 ? 'tenderRearYaw' : 'tenderFrontYaw',
        shapes: [],
        anchors: { pivot: point(0, 0, 0.72) },
      },
      s9Part(`${id}:frame`, p8Bogie(0, 1.6), id),
      s9Axles(`${id}:axles`, axles, 0.5, id),
      ...s9Wheels(axles, 0.5, { parent: id }, rotation),
    ];
  });
}
