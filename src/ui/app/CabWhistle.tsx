import { playWhistle } from '../sound/sound-engine';

export function CabWhistle({ locoId }: { locoId: string }) {
  return (
    <>
      <button onClick={() => playWhistle('shuntingWhistle', locoId)}>
        P · Pfiff
      </button>
      <button onClick={() => playWhistle('trainWhistle', locoId)}>
        L · Langer Pfiff
      </button>
    </>
  );
}
