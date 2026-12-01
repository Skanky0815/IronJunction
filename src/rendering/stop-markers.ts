import type { Graphics } from 'pixi.js';
import type { GameState } from '../shared/types';
import { offsetSample, sample } from '../simulation/geometry';

// Procedural trackside stop markers (#22), drawn on the right-hand side of
// the direction they apply to (like the signals). Sizes in metres.
export function drawStopMarkers(g: Graphics, s: GameState) {
  for (const marker of s.network.stopMarkers ?? []) {
    // Halttafeln stand only at the platform; other stopping points have no
    // trackside sign.
    if (!marker.board) continue;
    const geometry = s.network.edges[marker.position.edgeId].geometry,
      { direction } = marker.position;
    // Presentation only: a board standing at a signal is drawn 5 m towards
    // the station so the signal does not hide it; it acts at its position.
    const atSignal = s.network.signals.some(
      (sig) =>
        sig.kind !== 'distant' &&
        sig.position.edgeId === marker.position.edgeId &&
        Math.abs(sig.position.distance - marker.position.distance) < 3,
    );
    const distance = Math.min(
        geometry.length,
        Math.max(0, marker.position.distance - (atSignal ? 5 * direction : 0)),
      ),
      side = 3.2 * direction,
      p = offsetSample(geometry, distance, side),
      axis = sample(geometry, distance);
    const angle = axis.angle + (direction === 1 ? 0 : Math.PI),
      ux = Math.cos(angle),
      uy = Math.sin(angle),
      nx = -uy,
      ny = ux;
    if (marker.kind === 'bufferStop') {
      // Buffer stop beam across the track end and the Sh 2 stop disc.
      const end = direction === 1 ? geometry.length : 0,
        e = sample(geometry, end);
      g.moveTo(e.x - nx * 1.9, e.y - ny * 1.9)
        .lineTo(e.x + nx * 1.9, e.y + ny * 1.9)
        .stroke({ color: 0x4a3326, width: 1.1 });
      g.moveTo(e.x - nx * 1.9, e.y - ny * 1.9)
        .lineTo(e.x + nx * 1.9, e.y + ny * 1.9)
        .stroke({ color: 0xb2905e, width: 0.35 });
      g.rect(e.x - 0.7, e.y - 0.7, 1.4, 1.4)
        .fill(0xf4f0dc)
        .rect(e.x - 0.5, e.y - 0.5, 1, 1)
        .fill(0xb23a2b);
      continue;
    }
    // Post from the track side to the board.
    g.moveTo(axis.x + (p.x - axis.x) * 0.55, axis.y + (p.y - axis.y) * 0.55)
      .lineTo(p.x, p.y)
      .stroke({ color: 0x3d433a, width: 0.18 });
    if (marker.kind === 'stop') {
      // Halttafel: white board with black frame and an "H".
      g.rect(p.x - 0.8, p.y - 0.8, 1.6, 1.6)
        .fill(0xf7f4e6)
        .stroke({ color: 0x1f241f, width: 0.14 });
      g.moveTo(p.x - 0.4, p.y - 0.5)
        .lineTo(p.x - 0.4, p.y + 0.5)
        .moveTo(p.x + 0.4, p.y - 0.5)
        .lineTo(p.x + 0.4, p.y + 0.5)
        .moveTo(p.x - 0.4, p.y)
        .lineTo(p.x + 0.4, p.y)
        .stroke({ color: 0x1f241f, width: 0.16 });
    } else {
      // Rangierhalttafel: white board with black half-disc.
      g.rect(p.x - 0.8, p.y - 0.8, 1.6, 1.6)
        .fill(0xf7f4e6)
        .stroke({ color: 0x1f241f, width: 0.14 });
      g.moveTo(p.x - 0.62, p.y + 0.1)
        .arc(p.x, p.y + 0.1, 0.62, Math.PI, 0)
        .closePath()
        .fill(0x1f241f);
    }
  }
}
