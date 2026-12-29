import { Figure, FigureRow } from './Figure';
import { SwitchLanternFigures } from './SwitchLanternFigures';
import { switchLanternFront } from '../../rendering/switch-lantern-front';

export function SwitchEquipmentFigures() {
  return (
    <>
      <SwitchLanternFigures />
      <p>
        Die Weichenlaterne zeigt mit dem senkrechten weißen Balken den geraden
        Strang. Beim Abzweig zeigt sie von der Spitze einen Links- oder
        Rechtspfeil und vom Herzstück eine weiße Scheibe.
      </p>
      <FigureRow>
        <HandSwitchFigure branch={false} />
        <HandSwitchFigure branch />
      </FigureRow>
      <p>
        Klicke direkt auf den Handhebel oder das Gegengewicht auf der Karte, um
        die Weiche umzustellen. Gegengewicht und Laterne bewegen sich gemeinsam.
        Beim Umlegen hörst du den Hebel am Stellbock einrasten. Belegung und
        Fahrstraßensperren gelten auch für die Handweiche; beim Überfahren des
        Hebels mit der Maus wird ein Sperrgrund angezeigt.
      </p>
    </>
  );
}
function HandSwitchFigure({ branch }: { branch: boolean }) {
  const caption = `Handstellhebel · ${branch ? 'Abzweig' : 'Gerader Strang'}`;
  const polygons = switchLanternFront(1, branch, false, 1);
  return (
    <Figure caption={caption} label={caption} viewBox="0 0 170 100">
      <g
        transform="translate(24 88) scale(64)"
        data-testid="handbook-hand-switch"
        data-position={branch ? 'branch' : 'straight'}
        data-view="front"
      >
        {polygons.map((p, i) => (
          <polygon
            key={i}
            points={p.points.join(' ')}
            fill={`#${p.color.toString(16).padStart(6, '0')}`}
          />
        ))}
      </g>
    </Figure>
  );
}
