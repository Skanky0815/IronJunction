import type { RegisteredCab } from '../../shared/cab-profile';
import { cabLayouts } from '../../rendering/cab-layout';
import { cabPosition } from '../../rendering/cab-projection';
import type { CabLook } from '../../rendering/world-view-types';
type Props = {
  look: CabLook | null;
  setLook: (look: CabLook | null) => void;
  profile: RegisteredCab;
};
export function CabCamera({ look, setLook, profile }: Props) {
  const position = (side: CabLook['side'], seat?: CabLook['seat']) =>
    setLook(cabPosition(cabLayouts[profile.id], side, seat));
  if (look === null)
    return <button onClick={() => position(0)}>Führerstand</button>;
  return (
    <>
      <button
        aria-pressed={look.side === -1}
        title="← Links hinauslehnen"
        onClick={() => position(-1)}
      >
        Links
      </button>
      <button onClick={() => position(0)}>Armaturen</button>
      <button onClick={() => position(0, 'firebox')}>Feuerbüchse</button>
      <button onClick={() => position(0, 'window')}>Geradeaus</button>
      <button onClick={() => position(0, 'rear')}>Rückwand</button>
      <button
        aria-pressed={look.side === 1}
        title="→ Rechts hinauslehnen"
        onClick={() => position(1)}
      >
        Rechts
      </button>
      <button onClick={() => setLook(null)}>Außenansicht</button>
    </>
  );
}
