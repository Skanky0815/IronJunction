import { useState } from 'react';
import type { Vec3 } from '../../rendering/modular/assembly';
import type { ViewName } from './viewport/viewport-camera';
import type { TemplateImage } from './viewport/viewport-template';

export type Compare = 'off' | 'overlay' | 'side';
export type ViewOptions = {
  view: ViewName;
  viewVersion: number;
  tool: 'select' | 'measure';
  compare: Compare;
  anchors: boolean;
  highlight: boolean;
  template: boolean;
  collisions: boolean;
  left: boolean;
  right: boolean;
  help: boolean;
  picker: boolean;
};
export type TemplateState = {
  image: TemplateImage | null;
  opacity: number;
  modelOpacity: number;
  scale: number;
  offset: { x: number; z: number };
  calibrating: boolean;
  points: Vec3[];
};
const OPTIONS: ViewOptions = {
  view: 'left',
  viewVersion: 0,
  tool: 'select',
  compare: 'overlay',
  anchors: true,
  highlight: true,
  template: true,
  collisions: true,
  left: true,
  right: true,
  help: false,
  picker: false,
};
const TEMPLATE: TemplateState = {
  image: null,
  opacity: 0.5,
  modelOpacity: 1,
  scale: 1,
  offset: { x: 0, z: 2 },
  calibrating: false,
  points: [],
};

export function useViewOptions() {
  const [options, setOptions] = useState(OPTIONS);
  const [template, setTemplate] = useState(TEMPLATE);
  return {
    options,
    set: (patch: Partial<ViewOptions>) =>
      setOptions((o) => ({ ...o, ...patch })),
    showView: (view: ViewName) =>
      setOptions((o) => ({ ...o, view, viewVersion: o.viewVersion + 1 })),
    template,
    setTemplate: (patch: Partial<TemplateState>) =>
      setTemplate((t) => ({ ...t, ...patch })),
  };
}
export type ViewControls = ReturnType<typeof useViewOptions>;
