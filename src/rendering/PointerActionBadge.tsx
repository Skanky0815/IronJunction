import { useEffect, useState } from 'react';
import {
  ArrowRightFromLine,
  Brush,
  Droplet,
  Flame,
  Hourglass,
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
  sand: Hourglass,
  coal: Shovel,
  pullOut: ArrowRightFromLine,
  deslag: Flame,
  smokebox: Brush,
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
      className="pointer-action-row"
      style={{ top: action.y + 14 }}
      aria-hidden="true"
    >
      <div style={{ width: action.x + 12 }} />
      <div
        className="pointer-action"
        data-testid="pointer-action"
        data-action={action.kind}
      >
        <PointerActionIcon kind={action.kind} />
        <span>{action.title}</span>
        {action.detail && <small>{action.detail}</small>}
      </div>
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
