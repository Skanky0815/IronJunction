import { ActualCell, Stamp, time } from '../timetable/train-log-rows';

const planned = 9 * 3600;
const delay = 3 * 60;

export function TrainLogFigure() {
  return (
    <figure className="hb-figure train-log">
      <table aria-label="Beispiel aus dem Zugmeldebuch">
        <thead>
          <tr>
            <th scope="col">Zug</th>
            <th scope="col">Soll ab</th>
            <th scope="col">Ist ab</th>
            <th scope="col">Stempel</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">P 12</th>
            <td>{time(planned)}</td>
            <ActualCell at={planned + delay} delay={delay} />
            <td>
              <Stamp at={planned + delay + 60} />
            </td>
          </tr>
        </tbody>
      </table>
      <figcaption>
        P 12 fuhr drei Minuten später ab als geplant. Der Haken zeigt, dass du
        die Fahrt um 09:04 Uhr bestätigt hast.
      </figcaption>
    </figure>
  );
}
