import { Dialog } from '../common/Dialog';
import { portraitOf } from '../radio/portraits';
import { CHARACTERS, type CharacterId } from '../../shared/characters';

export function WelcomeDialog({
  station,
  speaker,
  text,
  onClose,
}: {
  station: string;
  speaker: CharacterId;
  text: string;
  onClose: () => void;
}) {
  const { name, role } = CHARACTERS[speaker];
  return (
    <Dialog
      label="Begrüßung"
      title="Dienstantritt"
      size="medium"
      className="welcome-dialog"
      onClose={onClose}
    >
      <figure className="industry-greeting welcome-greeting">
        <img src={portraitOf(speaker)} alt={name} />
        <figcaption>
          <q>
            Willkommen in {station}. {text}
          </q>
          <b>
            {name}, {role}
          </b>
        </figcaption>
      </figure>
      <button
        type="button"
        className="primary full"
        autoFocus
        onClick={onClose}
      >
        Dienst antreten
      </button>
    </Dialog>
  );
}
