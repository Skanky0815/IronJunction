import type { LineDirection } from '../../simulation/line-blocks';
import { BlockApparatusFace } from './BlockApparatusFace';

type Props = {
  neighbour: string;
  direction: LineDirection;
  cleared: boolean;
};

export function BlockApparatusFields({ neighbour, direction, cleared }: Props) {
  const outbound = direction === 'outbound';
  const locked = outbound && cleared;
  const incoming = !outbound && cleared;
  const fields: [string, boolean, string][] = [
    ['Anfangsfeld', false, 'frei'],
    ['Empfang', !outbound, outbound ? 'hier' : 'gesperrt'],
    ['Rückgabe­sperre', !locked, locked ? 'wirksam' : 'Ruhe'],
    ['Abgabe', outbound, outbound ? 'bereit' : 'erteilt'],
    ['Endfeld', incoming, incoming ? 'besetzt' : 'frei'],
  ];
  return fields.map(([label, blocked, state]) => (
    <span className="form-a-cell" key={label}>
      <BlockApparatusFace
        neighbour={neighbour}
        direction={neighbour}
        label={label}
        blocked={blocked}
        state={state}
      />
    </span>
  ));
}
