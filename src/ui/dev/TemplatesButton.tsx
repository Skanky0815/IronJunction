import { TrainFront } from 'lucide-react';
import type { AppCtx } from '../app/derive';

export function TemplatesButton({ ctx }: { ctx: AppCtx }) {
  const { panels } = ctx.ui;
  const open = panels.serviceDialog === 'templates';
  return (
    <button
      className="icon-button"
      title="Zugvorlagen (Dev)"
      aria-label="Zugvorlagen (Dev)"
      aria-haspopup="dialog"
      aria-current={open ? 'page' : undefined}
      onClick={() => {
        panels.setIndustryDialog(null);
        panels.setServiceDialog(open ? null : 'templates');
      }}
    >
      <TrainFront size={18} />
    </button>
  );
}
