import { useEffect, useState } from 'react';
import {
  ArrowRightFromLine,
  Droplet,
  Link,
  MapPin,
  PackageMinus,
  PackagePlus,
  Shovel,
  Unlink,
  Wrench,
} from 'lucide-react';
import type { PointerActionKind, PointerActionView } from './world-view-types';

const ICONS: Record<PointerActionKind, typeof Link> = {
  couple: Link,
  detach: Unlink,
  drive: MapPin,
  load: PackagePlus,
  unload: PackageMinus,
  water: Droplet,
  coal: Shovel,
  pullOut: ArrowRightFromLine,
  repair: Wrench,
};

type Props = {
  register: (show: (action: PointerActionView | null) => void) => void;
};

export function PointerActionBadge({ register }: Props) {
  const [action, setAction] = useState<PointerActionView | null>(null);
  useEffect(() => register(setAction), [register]);
  if (!action) return null;
  return (
    <div
      className="pointer-action"
      data-testid="pointer-action"
      data-action={action.kind}
      style={{ transform: `translate(${action.x + 16}px, ${action.y + 14}px)` }}
      aria-hidden="true"
    >
      <PointerActionIcon kind={action.kind} />
      <span>{action.title}</span>
      {action.detail && <small>{action.detail}</small>}
    </div>
  );
}

export function PointerActionIcon({
  kind,
  size = 14,
}: {
  kind: PointerActionKind;
  size?: number;
}) {
  const Icon = ICONS[kind];
  return <Icon size={size} aria-hidden="true" />;
}
