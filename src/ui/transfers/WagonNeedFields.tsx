import { CommodityIcon } from '../common/CommodityIcon';
import { commodityName } from '../../shared/commodity-name';
import type { Commodity, IndustryId, WagonNeed } from '../../shared/types';
import { finishedWagon } from '../../simulation/finished-vehicles';
import { cargoSpec, wagonClasses } from '../../simulation/wagon-classes';
import { routeAllowed } from '../../simulation/economy-state';
import { industry } from '../../simulation/industries';
import { TransferSelect } from './TransferSelect';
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

type CargoProps = Props & { value: WagonNeed; model: string };

export function WagonNeedFields(p: Props) {
  const wagon = classes.find((c) => c.key === p.value?.classKey);
  return (
    <div className="wagon-need-fields">
      <div className="wagon-need-vehicle">
        <WagonClassField {...p} />
        {p.value && <WagonCountField value={p.value} change={p.change} />}
      </div>
      {wagon && p.value && (
        <div className="wagon-need-cargo">
          <CommodityField {...p} value={p.value} model={wagon.model} />
          {p.value.loaded && (
            <DestinationField {...p} value={p.value} model={wagon.model} />
          )}
        </div>
      )}
    </div>
  );
}

function WagonClassField({ value, change }: Pick<Props, 'value' | 'change'>) {
  return (
    <label className="transfer-form-field">
      <span>Bauart</span>
      <TransferSelect
        value={value?.classKey ?? ''}
        onChange={(e) =>
          change(
            e.target.value ? needFor(e.target.value, value?.count) : undefined,
          )
        }
      >
        <option value="">Kein Wagenbedarf</option>
        {classes.map((c) => (
          <option key={c.key} value={c.key}>
            {c.model}
          </option>
        ))}
      </TransferSelect>
    </label>
  );
}

function WagonCountField({
  value,
  change,
}: Pick<CargoProps, 'value' | 'change'>) {
  return (
    <label className="transfer-form-field">
      <span>Anzahl</span>
      <input
        type="number"
        min={1}
        max={16}
        value={value.count}
        onChange={(e) => change({ ...value, count: Number(e.target.value) })}
      />
    </label>
  );
}

function loadingOptions(ctx: AppCtx, neighbourId: string, model: string) {
  return industry(neighbourId, ctx.state).stores.filter(
    (s) => s.role === 'output' && cargoSpec(model, s.commodity),
  );
}

function CommodityField(props: CargoProps) {
  const { ctx, neighbourId, model, value, change } = props;
  const options = loadingOptions(ctx, neighbourId, model);
  return (
    <label className="transfer-form-field">
      <span>
        {value.commodity && <CommodityIcon id={value.commodity} />}Ladung
      </span>
      <TransferSelect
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
        {options.map(({ commodity }) => (
          <option key={commodity} value={commodity}>
            {commodityName(commodity)}
          </option>
        ))}
      </TransferSelect>
    </label>
  );
}

function DestinationField({ ctx, neighbourId, value, change }: CargoProps) {
  const options = ctx.state.economy.industries.filter(
    ({ id }) =>
      routeAllowed(neighbourId as IndustryId, id, ctx.state) &&
      industry(id, ctx.state).stores.some(
        (s) => s.role === 'input' && s.commodity === value.commodity,
      ),
  );
  return (
    <label className="transfer-form-field">
      <span>Frachtziel</span>
      <TransferSelect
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
            {industry(id, ctx.state).name}
          </option>
        ))}
      </TransferSelect>
    </label>
  );
}
