import type { Commodity } from '../../shared/types';
import { FREIGHT_TARIFF } from '../../simulation/prices';
import { cargoSpec, cargoWagonClasses } from '../../simulation/wagon-classes';
import { mark, tonnes } from '../ledger/format';
import { Section } from './Figure';

function compatibleWagons(goods: Commodity) {
  const options = new Set<string>();
  for (const wagon of cargoWagonClasses) {
    const spec = cargoSpec(wagon.model, goods);
    if (!spec) continue;
    const name = [wagon.mark, wagon.pattern].filter(Boolean).join(' ');
    const amount = Math.min(wagon.capacity, spec.amount);
    options.add(`${name} (${tonnes(amount)})`);
  }
  return [...options];
}

const commodities = (Object.keys(FREIGHT_TARIFF) as Commodity[])
  .sort((a, b) => a.localeCompare(b, 'de'))
  .map((goods) => ({
    goods,
    wagons: compatibleWagons(goods),
    rate: mark(FREIGHT_TARIFF[goods], 0),
  }));

function CommodityTable() {
  return (
    <table className="hb-commodities" aria-label="Warenarten und Frachttarife">
      <thead>
        <tr>
          <th scope="col">Ware</th>
          <th scope="col">Wagen und Höchstmenge</th>
          <th scope="col">Erlös je t</th>
        </tr>
      </thead>
      <tbody>
        {commodities.map(({ goods, wagons, rate }) => (
          <tr key={goods}>
            <th scope="row">{goods}</th>
            <td>
              {wagons.map((wagon, index) => (
                <span key={wagon}>
                  {index > 0 && ', '}
                  <span className="hb-wagon-load">{wagon}</span>
                </span>
              ))}
            </td>
            <td>{rate}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function CommoditySection() {
  return (
    <Section title="Warenarten und passende Wagen">
      <p>
        Suche die Ware aus deinem Auftrag und vergleiche die Bauarten. Die Menge
        in Klammern gilt je Wagen, beim HH für das ganze Paar. Welche Waren und
        Wagen du vor Ort einsetzen kannst, hängt von den Betrieben und deinem
        Fahrzeugbestand ab.
      </p>
      <CommodityTable />
      <p>
        Der Frachterlös richtet sich nach der gelieferten Menge. Für Kohle zur
        Versorgung des eigenen Bahnbetriebswerks erhältst du keinen Frachterlös.
        Den Einkaufspreis findest du unter „Kassenbuch und Kosten“.
      </p>
    </Section>
  );
}
