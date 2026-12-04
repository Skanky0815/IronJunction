import { pw3EntryDoors, PW3_ENTRY_X } from './pw3-entry-doors';
import { box } from './platform-primitives';
import { PW3, pw3Part } from './pw3-spec';
import { pw3SideDetails, pw3Window, pw3SlidingDoor } from './pw3-details';

const windows = [
  { x: -4.4, width: 0.74, bottom: 2.55, top: 3.35, door: false },
  { x: -1.65, width: 0.78, bottom: 2.43, top: 3.1, door: false },
  { x: 2.72, width: 0.78, bottom: 2.43, top: 3.1, door: false },
];
const openings = [
  ...windows,
  ...PW3_ENTRY_X.map((x) => ({
    x,
    width: 0.94,
    bottom: 1.35,
    top: 3.3,
    door: true,
  })),
  { x: -0.15, width: 1.8, bottom: 1.4, top: 3.26, door: true },
].sort((a, b) => a.x - b.x);
export function pw3Body() {
  return [
    ...pw3EntryDoors(),
    ...[-1, 1].flatMap((side) => [
      pw3Part(`wall:${side}`, sideWall(side)),
      pw3Part(`side-fittings:${side}`, pw3SideDetails(side)),
      pw3Part(`sliding-door:${side}`, pw3SlidingDoor(side)),
      ...windows.map((w, i) =>
        pw3Part(
          `window:${side}:${i}`,
          pw3Window(w.x, side, w.width, w.bottom, w.top, w.door),
        ),
      ),
    ]),
  ];
}
function sideWall(side: number) {
  const cuts = [
    -PW3.end,
    ...openings.flatMap((w) => [w.x, w.x + w.width]),
    PW3.end,
  ];
  return cuts
    .slice(0, -1)
    .flatMap((x, i) => {
      const end = cuts[i + 1],
        mid = (x + end) / 2;
      const window = openings.find((w) => mid > w.x && mid < w.x + w.width);
      if (!window) return [panel(x, end - x, side, PW3.floor, PW3.eaves)];
      return [
        panel(x, end - x, side, PW3.floor, window.bottom),
        panel(x, end - x, side, window.top, PW3.eaves),
      ];
    })
    .concat([
      panel(-PW3.end, PW3.end + PW3.cabEnd, side, PW3.eaves, PW3.cabEaves),
    ]);
}
function panel(
  x: number,
  width: number,
  side: number,
  bottom: number,
  top: number,
) {
  return box(
    x,
    side * PW3.halfWidth - 0.045,
    bottom,
    width,
    0.09,
    Math.max(0.001, top - bottom),
    PW3.paint,
    'coachPaint',
  );
}
