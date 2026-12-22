import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { commodityName } from '../../shared/commodity-name';
import type { Vehicle } from '../../shared/types';
import { CommodityIcon } from './CommodityIcon';
import { regularGoods } from './wagon-goods';

export function GoodsLabel({ id }: { id?: string | null }) {
  if (!id) return <>leer</>;
  return (
    <>
      <CommodityIcon id={id} />
      {commodityName(id)}
    </>
  );
}

type BadgeProps = {
  id: string;
  size?: number;
  name?: string;
  preview?: boolean;
};

function GoodsHint({ anchor, name }: { anchor: DOMRect; name: string }) {
  const below = anchor.top < 64;
  const left = anchor.left + anchor.width / 2;
  const offset = `clamp(6px - ${left}px, -50%, 100vw - ${left}px - 100% - 6px)`;
  const transform = `translate(${offset}, ${below ? '0' : '-100%'})`;
  const top = below ? anchor.bottom + 6 : anchor.top - 6;
  return createPortal(
    <span
      aria-hidden="true"
      className="goods-hint"
      style={{ left, top, transform }}
    >
      {name}
    </span>,
    document.body,
  );
}

function useHint() {
  const [anchor, setAnchor] = useState<DOMRect | null>(null);
  useEffect(() => {
    if (!anchor) return;
    const hide = () => setAnchor(null);
    window.addEventListener('scroll', hide, true);
    window.addEventListener('resize', hide);
    return () => {
      window.removeEventListener('scroll', hide, true);
      window.removeEventListener('resize', hide);
    };
  }, [anchor]);
  return [anchor, setAnchor] as const;
}

export function GoodsBadge({
  id,
  size = 18,
  name = commodityName(id),
  preview = false,
}: BadgeProps) {
  const [anchor, setAnchor] = useHint();
  return (
    <span
      className="goods-badge"
      role="img"
      aria-label={name}
      onPointerEnter={(event) =>
        setAnchor(event.currentTarget.getBoundingClientRect())
      }
      onPointerLeave={() => setAnchor(null)}
      onPointerCancel={() => setAnchor(null)}
    >
      <CommodityIcon
        id={id === 'Bier' && !preview ? 'Sonstiges' : id}
        size={size}
        preview={preview}
      />
      {anchor && <GoodsHint anchor={anchor} name={name} />}
    </span>
  );
}

export function WagonGoods({ models }: { models: string[] }) {
  const ids = [...new Set(models.flatMap(regularGoods))];
  if (!ids.length) return null;
  return (
    <span className="wagon-goods">
      {ids.map((id) => (
        <GoodsBadge key={id} id={id} />
      ))}
    </span>
  );
}

export function hasLoadIcon(vehicle: Vehicle) {
  if (
    vehicle.kind === 'locomotive' ||
    vehicle.load <= 1e-7 ||
    !vehicle.cargo ||
    vehicle.cargo === 'Leer' ||
    vehicle.cargo === 'Bier'
  )
    return false;
  return (
    vehicle.kind === 'wagon' ||
    regularGoods(vehicle.model).some((id) => id === vehicle.cargo)
  );
}

export function LoadIcon({
  vehicle,
  standalone = false,
}: {
  vehicle: Vehicle;
  standalone?: boolean;
}) {
  if (!hasLoadIcon(vehicle)) return null;
  return standalone ? (
    <GoodsBadge id={vehicle.cargo} />
  ) : (
    <CommodityIcon id={vehicle.cargo} />
  );
}
