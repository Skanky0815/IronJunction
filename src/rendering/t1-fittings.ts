import { point as p } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T11, t11Part } from './t11-spec';

const { black, greenLight, brass } = T11;

export function brombergSteamPipe(s: number) {
  const bend = (t: number) => {
    const a = 0.36 + t * 1.05;
    return p(
      1.81 + 0.38 * t,
      s * 0.612 * Math.sin(a),
      1.75 + 0.612 * Math.cos(a),
    );
  };
  const foot = p(2.36, s * 0.94, 1.205);
  return t11Part('steam-pipe:' + s, [
    tube(p(1.81, s * 0.22, 2.19), p(1.81, s * 0.22, 2.47), 0.099, black),
    tube(p(1.81, s * 0.22, 2.465), p(1.81, s * 0.22, 2.5), 0.117, greenLight),
    tube(p(1.81, s * 0.22, 2.49), p(1.81, s * 0.22, 2.56), 0.038, brass),
    ...Array.from({ length: 8 }, (_, i) =>
      tube(bend(i / 8), bend((i + 1.16) / 8), 0.069, black),
    ),
    tube(bend(1), foot, 0.069, black),
    tube(foot, p(2.346, s * 0.912, 1.26), 0.094, black),
    tube(p(2.36, s * 0.94, 1.15), p(2.43, s * 1.07, 0.965), 0.074, black),
    tube(p(2.43, s * 0.423, 2.104), p(2.43, s * 0.69, 2.104), 0.023, black),
    box(2.241, s * 0.69 - 0.017, 1.927, 0.378, 0.034, 0.18, black),
  ]);
}

export function brombergWhistle() {
  return t11Part('whistle', [
    tube(p(-1.04, 0, 2.23), p(-1.04, 0, 2.48), 0.17, greenLight),
    tube(p(-1.04, 0, 2.48), p(-1.04, 0, 2.71), 0.101, black),
    tube(p(-1.04, 0, 2.71), p(-1.04, 0, 3.225), 0.041, black),
    tube(p(-1.04, 0, 2.51), p(1.81, 0, 2.43), 0.022, black),
    tube(p(1.81, -0.22, 2.43), p(1.81, 0.22, 2.43), 0.03, black),
  ]);
}
