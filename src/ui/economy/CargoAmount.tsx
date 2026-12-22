import { commodityName } from '../../shared/commodity-name';
import type { Commodity } from '../../shared/types';
import { CommodityIcon } from '../common/CommodityIcon';
import { tonnes } from './economy-view';

type Amount = { commodity: Commodity; amount: number };

export function CargoAmount({ order }: { order: Amount }) {
  return (
    <>
      <CommodityIcon id={order.commodity} />
      {tonnes(order.amount)} {commodityName(order.commodity)}
    </>
  );
}
