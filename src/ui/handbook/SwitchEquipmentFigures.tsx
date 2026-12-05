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
        Die Dreiwegweiche im Bw hat zwei Handhebel: W10 stellt links ins
        Schuppengleis 1, W14 rechts ins Kohlegleis; liegen beide gerade, geht es
        ins Schuppengleis 2. Klicke direkt auf den Handhebel oder das
        Gegengewicht auf der Karte, um eine Hälfte umzustellen. Alternativ
        wählst du die Weiche und nutzt „Weiche umstellen“ im Inspektor.
        Gegengewicht und Laterne bewegen sich gemeinsam. Belegung und
        Fahrstraßensperren gelten auch für die Handweiche; beim Überfahren des
        Hebels mit der Maus wird ein Sperrgrund angezeigt.
      </p>
    </>
  );
}
function HandSwitchFigure({ branch }: { branch: boolean }) {
  const caption = `Handstellhebel · ${branch ? 'Abzweig' : 'Grundstellung'}`;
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
