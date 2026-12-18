import { createContext, useContext } from 'react';
import type { EditorStore } from './use-editor';
import type { Derived } from './use-derived';
import type { Actions } from './use-actions';
import type { ViewControls } from './use-view-options';

export type EditorContextValue = EditorStore & {
  derived: Derived;
  actions: Actions;
  view: ViewControls;
  ready: boolean;
};
export const EditorContext = createContext<EditorContextValue | null>(null);
export function useEditor() {
  const value = useContext(EditorContext);
  if (!value) throw Error('Asset-Editor ohne Kontext');
  return value;
}
export const formatMm = (metres: number) =>
  Math.round(metres * 1000).toLocaleString('de-DE');
