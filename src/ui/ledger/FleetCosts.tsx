import { LoadIcon } from '../common/WagonGoods';
import { railways } from '../../shared/railways';
import type { GameState, Vehicle } from '../../shared/types';
import { ownVehicle } from '../../simulation/prices';
import { mark } from './format';

function CostRow({ v }: { v: Vehicle }) {
  return (
    <tr>
      <th scope="row">
        <LoadIcon vehicle={v} standalone />
        {v.number}
      </th>
      <td>
        {v.model}
        {v.administration && <small> · {railways[v.administration]}</small>}
      </td>
      <td className="amount">{mark(v.purchaseCost, 0)}</td>
      <td className="amount">{mark(v.operatingCost)}</td>
    </tr>
  );
}

function CostHead() {
  return (
    <thead>
      <tr>
        <th scope="col">Fahrzeug</th>
        <th scope="col">Bauart</th>
        <th scope="col" className="amount">
          Kaufpreis
        </th>
        <th scope="col" className="amount">
          Unterhalt je Tag
        </th>
      </tr>
    </thead>
  );
}

function CostTotal({ own }: { own: Vehicle[] }) {
  return (
    <tfoot>
      <tr>
        <th scope="row" colSpan={2}>
          {own.length} eigene Fahrzeuge
        </th>
        <td className="amount">
          {mark(
            own.reduce((n, v) => n + v.purchaseCost, 0),
            0,
          )}
        </td>
        <td className="amount">
          {mark(own.reduce((n, v) => n + v.operatingCost, 0))}
        </td>
      </tr>
    </tfoot>
  );
}

export function FleetCosts({ state }: { state: GameState }) {
  const own = Object.values(state.vehicles).filter(
    (v) => ownVehicle(v) && !v.loan,
  );
  return (
    <>
      <table className="ledger-table" aria-label="Kosten eigener Fahrzeuge">
        <CostHead />
        <tbody>
          {own.map((v) => (
            <CostRow key={v.id} v={v} />
          ))}
        </tbody>
        <CostTotal own={own} />
      </table>
      <p className="subtle">
        Kaufpreise und Unterhalt je Bauart stehen auch im Katalog. Fahrzeuge der
        Staatsbahn und der Streckendienste kosten dich nichts.
      </p>
    </>
  );
}
