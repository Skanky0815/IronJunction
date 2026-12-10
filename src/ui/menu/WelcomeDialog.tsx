import { Dialog } from '../common/Dialog';
import { portraitOf } from '../radio/portraits';
import { CHARACTERS } from '../../shared/characters';

const SPEAKER = 'albrecht-von-hagen';
const TEXT =
  'Willkommen in Falkenried. Sie übernehmen ab sofort den Bahnhof. Bringen Sie die Züge sicher durch, rangieren Sie die Güterwagen und bedienen Sie die Anschlüsse. Wenn der Betrieb rundläuft, höre ich nichts von Ihnen. Das wäre mir das Liebste.';

export function WelcomeDialog({ onClose }: { onClose: () => void }) {
  const { name, role } = CHARACTERS[SPEAKER];
  return (
    <Dialog
      label="Begrüßung"
      title="Dienstantritt"
      size="medium"
      className="welcome-dialog"
      onClose={onClose}
    >
      <figure className="industry-greeting welcome-greeting">
        <img src={portraitOf(SPEAKER)} alt={name} />
        <figcaption>
          <q>{TEXT}</q>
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
