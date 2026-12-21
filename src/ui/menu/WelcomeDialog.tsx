import { Dialog } from '../common/Dialog';
import { portraitOf } from '../radio/portraits';
import { CHARACTERS, type CharacterId } from '../../shared/characters';

type WelcomeProps = {
  station: string;
  speaker: CharacterId;
  text: string;
  onClose: () => void;
};
function Greeting({ speaker, station, text }: WelcomeProps) {
  const { name, role } = CHARACTERS[speaker];
  return (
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
  );
}
export function WelcomeDialog(props: WelcomeProps) {
  const { onClose } = props;
  return (
    <Dialog
      label="Begrüßung"
      title="Dienstantritt"
      size="medium"
      className="welcome-dialog"
      onClose={onClose}
    >
      <Greeting {...props} />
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
