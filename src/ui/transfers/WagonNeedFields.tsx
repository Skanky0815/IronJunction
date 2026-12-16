import type { Commodity, IndustryId, WagonNeed } from '../../shared/types';
import { finishedWagon } from '../../simulation/finished-vehicles';
import { cargoSpec, wagonClasses } from '../../simulation/wagon-classes';
import { routeAllowed } from '../../simulation/economy-state';
import { industry } from '../../simulation/industries';
import type { AppCtx } from '../app/derive';

const classes = wagonClasses.filter((c) => c.goods && finishedWagon(c));

type Props = {
  ctx: AppCtx;
  neighbourId: string;
  value: WagonNeed | undefined;
  change: (need?: WagonNeed) => void;
};

function needFor(classKey: string, count = 1): WagonNeed {
  return { classKey, count, commodity: null, destination: null, loaded: false };
}

export function WagonNeedFields(p: Props) {
  const wagon = classes.find((c) => c.key === p.value?.classKey);
  return (
    <>
      <label>
        Wagen mitnehmen{' '}
        <select
          value={wagon?.key ?? ''}
          onChange={(e) =>
            p.change(
              e.target.value
                ? needFor(e.target.value, p.value?.count)
                : undefined,
            )
          }
        >
          <option value="">Kein Wagenbedarf</option>
          {classes.map((c) => (
            <option key={c.key} value={c.key}>
              {c.model}
            </option>
          ))}
        </select>
      </label>
      {wagon && p.value && (
        <CargoFields {...p} value={p.value} model={wagon.model} />
      )}
    </>
  );
}

type CargoProps = Props & { value: WagonNeed; model: string };

function CargoFields(p: CargoProps) {
  return (
    <>
      <label>
        Anzahl{' '}
        <input
          type="number"
          min={1}
          max={16}
          value={p.value.count}
          onChange={(e) =>
            p.change({ ...p.value, count: Number(e.target.value) })
          }
        />
      </label>
      <CommodityField {...p} />
      {p.value.loaded && <DestinationField {...p} />}
    </>
  );
}

function CommodityField({ neighbourId, model, value, change }: CargoProps) {
  const options = industry(neighbourId as IndustryId).stores.filter(
    (s) => s.role === 'output' && cargoSpec(model, s.commodity),
  );
  return (
    <label>
      Ladung{' '}
      <select
        value={value.commodity ?? ''}
        onChange={(e) =>
          change({
            ...value,
            commodity: (e.target.value || null) as Commodity | null,
            loaded: !!e.target.value,
            destination: null,
          })
        }
      >
        <option value="">Leer</option>
        {options.map((s) => (
          <option key={s.commodity}>{s.commodity}</option>
        ))}
      </select>
    </label>
  );
}

function DestinationField({ ctx, neighbourId, value, change }: CargoProps) {
  const options = ctx.state.economy.industries.filter(
    ({ id }) =>
      routeAllowed(neighbourId as IndustryId, id) &&
      industry(id).stores.some(
        (s) => s.role === 'input' && s.commodity === value.commodity,
      ),
  );
  return (
    <label>
      Frachtziel{' '}
      <select
        value={value.destination ?? ''}
        onChange={(e) =>
          change({
            ...value,
            destination: (e.target.value || null) as IndustryId | null,
          })
        }
      >
        <option value="">Frachtziel wählen</option>
        {options.map(({ id }) => (
          <option key={id} value={id}>
            {industry(id).name}
          </option>
        ))}
      </select>
    </label>
  );
}
