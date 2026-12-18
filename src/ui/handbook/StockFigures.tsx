import { GaugeBar } from '../economy/IndustryGauges';

export function StockFigures() {
  return (
    <div className="hb-stocks">
      <figure className="hb-figure">
        <b>Eingang · Rundholz</b>
        <GaugeBar
          x={{ role: 'input', capacity: 40, minimum: 12, target: 0 }}
          amount={8}
          extra={16}
        />
        <figcaption>
          8 t im Lager, 16 t unterwegs. Erst mit der Lieferung steigt der Vorrat
          über den Mindestbestand von 12 t.
        </figcaption>
      </figure>
      <figure className="hb-figure">
        <b>Ausgang · Schnittholz</b>
        <GaugeBar
          x={{ role: 'output', capacity: 40, minimum: 0, target: 20 }}
          amount={32}
          extra={8}
        />
        <figcaption>
          Von 32 t sind 8 t reserviert. Für neue Aufträge bleiben 24 t frei.
        </figcaption>
      </figure>
    </div>
  );
}
