import type { LineStatus } from '../../simulation/line-blocks';
import { BlockApparatusFace } from './BlockApparatusFace';

type Props = {
  neighbour: string;
  line: Pick<LineStatus, 'direction' | 'state'>;
  status: string;
};

function fields(line: Pick<LineStatus, 'direction' | 'state'>, status: string) {
  const outbound = line.direction === 'outbound';
  const busy = line.state !== 'free';
  return [
    {
      label: 'Anfangsfeld',
      direction: '⇢ Ausfahrt',
      blocked: busy && outbound,
      state: busy && outbound ? status : 'frei',
    },
    {
      label: 'Endfeld',
      direction: '⇠ Einfahrt',
      blocked: busy && !outbound,
      state: busy && !outbound ? status : 'frei',
    },
    {
      label: 'Erlaubnis',
      direction: outbound ? '⇢ Ausfahrt' : '⇠ Einfahrt',
      blocked: !outbound,
      state: outbound ? 'hier' : 'beim Nachbarn',
    },
  ];
}

export function BlockApparatusFields({ neighbour, line, status }: Props) {
  return (
    <>
      {fields(line, status).map((field) => (
        <BlockApparatusFace
          key={field.label}
          neighbour={neighbour}
          {...field}
        />
      ))}
    </>
  );
}
