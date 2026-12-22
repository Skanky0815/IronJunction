import { commodityName } from '../shared/commodity-name';
import type { Commodity } from '../shared/types';
import { workVariant } from '../shared/work-wagon-variants';
import { FREIGHT_TARIFF } from '../simulation/prices';
import { cargoSpec, cargoWagonClasses } from '../simulation/wagon-classes';
import { CommodityIcon } from '../ui/common/CommodityIcon';
import { tonnes } from '../ui/ledger/format';

function LoadLinks({ id }: { id: Commodity }) {
  return cargoWagonClasses.map((wagon) => {
    const spec = cargoSpec(wagon.model, id);
    if (!spec) return null;
    const level = encodeURIComponent(`wagenladung:${wagon.key}:${id}`);
    const work = workVariant(wagon.key);
    const name = work
      ? `X · ${work.name}`
      : [
          wagon.mark,
          wagon.pattern,
          wagon.cab === 'always' ? 'mit Bremserhaus' : '',
        ]
          .filter(Boolean)
          .join(' ');
    return (
      <a key={wagon.key} href={`/spiel.html?kulisse=aus&testebene=${level}`}>
        {name} · {tonnes(spec.amount)}
      </a>
    );
  });
}

function LoadRow({ id }: { id: Commodity }) {
  return (
    <tr>
      <th scope="row">
        <CommodityIcon id={id} size={22} preview />
        {commodityName(id)}
        {id === 'Bier' && ' (Vorschau)'}
      </th>
      <td>
        <LoadLinks id={id} />
      </td>
    </tr>
  );
}

const ids = (Object.keys(FREIGHT_TARIFF) as Commodity[]).sort((a, b) =>
  commodityName(a).localeCompare(commodityName(b), 'de'),
);

export function CommodityWagons() {
  return (
    <>
      <p>
        Wähle eine Bauart für die volle Ladung auf dem Testgleis. Die Szene
        benötigt keinen Auftrag. Einige Ladungen sind nur im Inspektor sichtbar.
      </p>
      <table className="load-links">
        <thead>
          <tr>
            <th>Ware</th>
            <th>Wagen und Höchstmenge</th>
          </tr>
        </thead>
        <tbody>
          {ids.map((id) => (
            <LoadRow key={id} id={id} />
          ))}
        </tbody>
      </table>
    </>
  );
}
