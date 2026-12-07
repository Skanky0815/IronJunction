import { Text } from 'pixi.js';
import type { Container } from 'pixi.js';
import { transform } from './modular/assembly';
import type { PlacedPart } from './modular/assembly';
import { liveDecal } from './live-decals';

export function addCrossingWarningText(root: Container, parts: PlacedPart[]) {
  for (const part of parts.filter((p) => p.id.endsWith('warning:face'))) {
    addInscription(root, part, 'title', 'Halt!', 0.34, 0.15);
    addInscription(
      root,
      part,
      'inscription',
      'wenn die Schranke\ngeschlossen ist, oder\ndie Glocke der\nSchranke ertönt.',
      0.73,
      0.39,
    );
  }
}

function addInscription(
  root: Container,
  part: PlacedPart,
  anchor: string,
  value: string,
  width: number,
  height: number,
) {
  const text = new Text({
    text: value,
    style: {
      fontFamily: 'Arial, sans-serif',
      fontSize: 32,
      fontWeight: 'bold',
      fill: 0x242b24,
      align: 'center',
      lineHeight: 36,
    },
  });
  text.anchor.set(0.5);
  liveDecal(text, {
    anchor: transform(part.anchors![anchor], part.position, part.angle),
    along: part.angle,
    normal: part.angle,
    kx: width / text.width,
    kz: height / text.height,
  });
  root.addChild(text);
}
