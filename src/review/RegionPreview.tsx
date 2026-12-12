import { type ReactNode, useLayoutEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import type { AppUi } from '../ui/app/useAppUi';
import {
  defaultRegion,
  previewRegion,
  RegionContext,
  regions,
  type Region,
} from '../ui/app/regions';

const choices = { original: 'Original', ...regions };

function useRegion() {
  const [region, select] = useState<Region | 'original'>(
    () => previewRegion() ?? 'original',
  );
  useLayoutEffect(() => {
    const { dataset } = document.documentElement;
    if (region === 'original') delete dataset.region;
    else dataset.region = region;
    return () => {
      dataset.region = defaultRegion;
    };
  }, [region]);
  return { region, select };
}

type PreviewProps = { view: AppUi['view']; children: ReactNode };

export function RegionPreview({ view, children }: PreviewProps) {
  const choice = useRegion();
  return (
    <RegionContext.Provider value={choice.region}>
      {children}
      <RegionControls view={view} {...choice} />
    </RegionContext.Provider>
  );
}

type Controls = Pick<PreviewProps, 'view'> & ReturnType<typeof useRegion>;

function RegionControls({ view, region, select }: Controls) {
  return (
    <aside className="region-preview" aria-label="Entwurf vergleichen">
      <div className="segmented">
        {(Object.keys(choices) as (keyof typeof choices)[]).map((id) => (
          <button
            key={id}
            aria-pressed={region === id}
            onClick={() => select(id)}
          >
            {choices[id]}
          </button>
        ))}
      </div>
      <button
        className="secondary"
        onClick={() => view.setDarkMode(!view.darkMode)}
      >
        {view.darkMode ? <Sun size={14} /> : <Moon size={14} />}
        {view.darkMode ? 'Hell' : 'Dunkel'}
      </button>
    </aside>
  );
}
