import { TrainFront } from 'lucide-react';
import type { AppCtx } from './derive';

function HandbookSteps() {
  return (
    <ol>
      <li>
        Stellwerk Falkenried West öffnen: W01 auf Gleisharfe und W02 auf Gleis 2
        stellen. Danach Lok auswählen.
      </li>
      <li>
        „Fahrziel setzen“ wählen, auf Gleis 2 hinter die Wagen klicken. Die Lok
        fährt bei freiem Fahrweg los und hält vor der Wagengruppe.
      </li>
      <li>
        Nach dem Halt „Ankuppeln“ und anschließend „Richtung wechseln“ wählen.
        Nun zieht die Lok die Wagen zurück.
      </li>
      <li>
        Über W02 und W01 hinaus bis in die westliche Zufahrt fahren. Der letzte
        Wagen muss die Weichen räumen.
      </li>
      <li>
        W02 auf Fortsetzung stellen und W08 auf Gleis 3 belassen. Richtung
        wechseln und die Wagen hineinschieben.
      </li>
      <li>
        In der Verbandliste hinter dem dritten Wagen trennen. Die abgestellten
        Wagen bleiben im Gleis.
      </li>
    </ol>
  );
}

export function Handbook({ ctx }: { ctx: AppCtx }) {
  return (
    <div className="panel-content handbook">
      <h2>Willkommen in Falkenried.</h2>
      <p>
        Hier zählt jeder einzelne Wagen. Übernimm die Rangierlok und stelle
        deine erste Wagengruppe um.
      </p>
      <HandbookSteps />
      <p>
        Die Lok beschleunigt und bremst selbstständig. Fahrstraßen verriegeln
        Weichen bis hinter den letzten Wagen. Danach kann die Fahrstraße auch
        während der Fahrt aufgelöst werden. Am Ziel wird sie automatisch
        freigegeben. „Anhalten“ löst eine Betriebsbremsung aus. Ziele hinter der
        aktuellen Fahrtrichtung erfordern einen Richtungswechsel.
      </p>
      <button
        className="secondary full"
        onClick={() => {
          ctx.ui.select({ kind: 'vehicle', id: 'lok-01' });
        }}
      >
        <TrainFront size={15} />
        Lokomotive auswählen
      </button>
    </div>
  );
}
