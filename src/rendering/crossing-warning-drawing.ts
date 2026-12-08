import type { Container } from 'pixi.js';
import { transform } from './modular/assembly';
import type { PlacedPart } from './modular/assembly';
import { legendBox } from './lettering/letter-quads';
import { createLegends } from './lettering/lettering';
import type { LegendText, Legends } from './lettering/lettering';

export function addCrossingWarningText(root: Container, parts: PlacedPart[]) {
  const legends = createLegends(root);
  for (const part of parts.filter((p) => p.id.endsWith('warning:face'))) {
    addInscription(legends, part, 'title', 'Halt!', 0.34, 0.15);
    addInscription(
      legends,
      part,
      'inscription',
      'wenn die Schranke\ngeschlossen ist, oder\ndie Glocke der\nSchranke ertönt.',
      0.73,
      0.39,
    );
  }
  legends.mount();
}

function addInscription(
  legends: Legends,
  part: PlacedPart,
  anchor: string,
  value: string,
  width: number,
  height: number,
) {
  const legend: LegendText = {
      text: value,
      fill: 0x242b24,
      align: 'center',
      lineHeight: 36,
      anchor: [0.5, 0.5],
    },
    box = legendBox(legend);
  legends.add(legend, {
    anchor: transform(part.anchors![anchor], part.position, part.angle),
    along: part.angle,
    kx: width / (box.right - box.left),
    kz: height / (box.bottom - box.top),
  });
}
