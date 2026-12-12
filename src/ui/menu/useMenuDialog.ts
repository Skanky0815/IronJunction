import { useEffect, useRef } from 'react';
import type { AppCtx } from '../app/derive';
import type { MenuChoice } from './MenuButtons';

export function menuDialogOpen(ctx: AppCtx) {
  const { panels } = ctx.ui;
  return panels.catalog || panels.optionsOpen || panels.handbook;
}

export function useMenuDialog(ctx: AppCtx) {
  const focus = useRef<HTMLElement | null>(null);
  const covered = menuDialogOpen(ctx);
  useEffect(() => {
    if (!covered) focus.current?.focus();
  }, [covered]);
  const { panels } = ctx.ui;
  const dialogs: Partial<Record<MenuChoice, (open: boolean) => void>> = {
    options: panels.setOptionsOpen,
    handbook: panels.setHandbook,
    catalog: panels.setCatalog,
  };
  return (choice: MenuChoice) => {
    const show = dialogs[choice];
    if (!show) return false;
    focus.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    show(true);
    return true;
  };
}
