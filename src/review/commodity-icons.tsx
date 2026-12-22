import { CommodityWagons } from './commodity-wagons';
import { createGame } from '../simulation/fixed-timetable';
import { industry } from '../simulation/industries';
import { nmUnloading } from '../test-levels/levels/e2e-nm';
import { WagonSuitability } from '../ui/app/WagonCard';
import '../ui/styles/vehicles.css';
import { SupplySpecs } from '../ui/app/VehicleSpecs';
import { RecipeCard, StoreGauge } from '../ui/economy/IndustryGauges';
import { Facts } from '../ui/catalog/CatalogDetail';
import { wagonEntries } from '../ui/catalog/wagon-entries';
import '../ui/styles/economy.css';
import '../ui/styles/inspector.css';
import '../ui/styles/dialogs.css';
import { createRoot } from 'react-dom/client';
import { commodityName } from '../shared/commodity-name';
import { farm } from '../ui/common/commodity-farm';
import { industryMotifs } from '../ui/common/commodity-industry';
import { CommodityGlyph, CommodityIcon } from '../ui/common/CommodityIcon';
import '../ui/styles/tokens.css';

const goods = [
  'Kartoffeln',
  'Getreidesäcke',
  'Schotter',
  'Kohle',
  'Stückgut',
  'Expressgut',
  'Post',
  'Rundholz',
  'Schnittholz',
  'Seefisch',
  'Bier',
];
const sizes = [16, 20, 24];
const params = new URLSearchParams(location.search);
const theme = params.get('theme');
const wagons = params.has('wagen');
const planned = params.has('geplant');
document.documentElement.dataset.theme = theme ?? 'light';

function CatalogExamples() {
  const entries = wagonEntries().filter((e) =>
    ['smlru', 'nm', 'omk'].includes(e.id),
  );
  return entries.map((e) => (
    <Facts
      compact
      key={e.id}
      facts={e.facts.filter(([label]) =>
        ['Gattungszeichen', 'Waren im Spiel'].includes(label),
      )}
    />
  ));
}

function Examples() {
  const state = createGame();
  const vehicle = Object.values(nmUnloading().vehicles)[0];
  return (
    <>
      <h3>Wagenkarte · Kühlwagen</h3>
      <dl className="specs">
        <SupplySpecs vehicle={vehicle} />
        <WagonSuitability model={vehicle.model} />
      </dl>
      <h3>Betriebe · Sägewerk</h3>
      {industry('saw', state).stores.map((x) => (
        <StoreGauge key={x.commodity} state={state} id="saw" x={x} />
      ))}
      <RecipeCard state={state} id="saw" i={0} />
      <h3>Kaufdialog</h3>
      <CatalogExamples />
    </>
  );
}

function PlannedSamples() {
  return Object.entries({ ...farm, ...industryMotifs }).map(
    ([group, items]) => (
      <tbody key={group}>
        <tr>
          <th className="group" colSpan={4}>
            {group}
          </th>
        </tr>
        {Object.entries(items).map(([label, motif]) => (
          <tr key={label}>
            <th>{label}</th>
            {sizes.map((size) => (
              <td key={size}>
                <CommodityGlyph size={size}>{motif}</CommodityGlyph>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    ),
  );
}

function ExistingSamples() {
  return (
    <tbody>
      {goods.map((id) => (
        <tr key={id}>
          <th>
            {commodityName(id)} {id === 'Bier' && <small>(Vorschau)</small>}
          </th>
          {sizes.map((size) => (
            <td key={size}>
              <CommodityIcon id={id} size={size} preview />
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  );
}

function Samples() {
  return (
    <table>
      <thead>
        <tr>
          <th>{theme === 'dark' ? 'Dunkel' : 'Hell'}</th>
          {sizes.map((size) => (
            <th key={size}>{size} px</th>
          ))}
        </tr>
      </thead>
      {planned ? <PlannedSamples /> : <ExistingSamples />}
    </table>
  );
}

function Overview() {
  const view = planned ? '&geplant' : '';
  return (
    <>
      <h1>IronJunction · Waren-Icons</h1>
      <nav>
        <a href="?geplant" aria-current={planned ? 'page' : undefined}>
          Weitere Waren
        </a>
        <a href="?" aria-current={!planned && !wagons ? 'page' : undefined}>
          Bisherige Waren
        </a>
        <a href="?wagen" aria-current={wagons ? 'page' : undefined}>
          Wagenladungen
        </a>
        <label>
          <input type="checkbox" /> Graustufen
        </label>
      </nav>
      {wagons ? (
        <CommodityWagons />
      ) : (
        <section className={planned ? 'planned' : undefined}>
          <iframe title="Helle Ansicht" src={'?theme=light' + view} />
          <iframe title="Dunkle Ansicht" src={'?theme=dark' + view} />
        </section>
      )}
    </>
  );
}

createRoot(document.getElementById('root')!).render(
  theme ? (
    <>
      <Samples />
      {!planned && <Examples />}
    </>
  ) : (
    <Overview />
  ),
);
