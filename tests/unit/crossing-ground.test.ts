import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { roadCrossingSite } from '../../src/rendering/road-crossing-site';
import { placedCrossingParts } from '../../src/rendering/crossing-study-model';
import { liftCrossingPart } from '../../src/rendering/road-crossing-ground';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';

describe('Schrankenbaugruppen auf Straße und Böschung', () => {
  it('hält Fenster, Fachwerk und Dach starr auf dem gemeinsamen Haussockel', () => {
    const s = createWorld(),
      site = roadCrossingSite(s.network)!;
    const house = placedCrossingParts(
      'complete',
      0,
      site.angle,
      undefined,
      site.width,
    ).filter((p) => p.id.startsWith('keeper'));
    const offsets = house.map(
      (p) => liftCrossingPart(s.network, site, p).position.z - p.position.z,
    );
    expect(Math.max(...offsets) - Math.min(...offsets)).toBeLessThan(1e-10);
  });

  it('erhält den Kontakt zwischen Hand und Kurbel auf der Straßenböschung', () => {
    const s = createWorld(),
      site = roadCrossingSite(s.network)!;
    const parts = placedCrossingParts(
      'complete',
      0.5,
      site.angle,
      { visible: true, working: true, crank: 1.7 },
      site.width,
    ).map((p) => liftCrossingPart(s.network, site, p));
    const hand = assemblyAnchor(
      parts,
      'winch:attendant:personnel:driver',
      'leftHand',
    )!;
    const crank = assemblyAnchor(parts, 'winch:winch', 'crank')!;
    expect(
      Math.hypot(hand.x - crank.x, hand.y - crank.y, hand.z - crank.z),
    ).toBeLessThan(1e-10);
    expect(
      parts.find((p) => p.id === 'west:barrier:foot')!.position.z,
    ).toBeGreaterThan(0);
  });
});
