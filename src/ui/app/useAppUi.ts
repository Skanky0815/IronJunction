import { useState } from 'react';
import { handbookOnStart } from './handbook-start';
import type { Selection } from '../../shared/types';
import type { RouteOption } from '../../simulation/detected-routes';

export type InspectorTab = 'betrieb' | 'fahrzeuge' | 'fahrplan' | 'auftraege';
export type MapMode = 'select' | 'route';
export type TrafficTab = 'freight' | 'passenger' | 'through';

function useViewOptions() {
  const [showRoutes, setShowRoutes] = useState(true),
    [showSignals, setShowSignals] = useState(true),
    [showTrackNames, setShowTrackNames] = useState(true),
    [showSelectionFrames, setShowSelectionFrames] = useState(true),
    [showBlocks, setShowBlocks] = useState(false),
    [showJourneyTargets, setShowJourneyTargets] = useState(true);
  return {
    showRoutes,
    setShowRoutes,
    showSignals,
    setShowSignals,
    showTrackNames,
    setShowTrackNames,
    showSelectionFrames,
    setShowSelectionFrames,
    showBlocks,
    setShowBlocks,
    showJourneyTargets,
    setShowJourneyTargets,
  };
}

function useHover() {
  const [hoveredRoute, setHoveredRoute] = useState<RouteOption | null>(null),
    [hoveredBlock, setHoveredBlock] = useState<string | null>(null),
    [hoveredLever, setHoveredLever] = useState<Selection>(null);
  return {
    hoveredRoute,
    setHoveredRoute,
    hoveredBlock,
    setHoveredBlock,
    hoveredLever,
    setHoveredLever,
  };
}

function useNavigation() {
  const [selection, setSelection] = useState<Selection>({
      kind: 'vehicle',
      id: 'lok-01',
    }),
    [mode, setMode] = useState<MapMode>('select'),
    [tab, setTab] = useState<InspectorTab>('betrieb'),
    [trafficTab, setTrafficTab] = useState<TrafficTab>('freight');
  return {
    selection,
    setSelection,
    mode,
    setMode,
    tab,
    setTab,
    trafficTab,
    setTrafficTab,
  };
}

function usePanels() {
  const [optionsOpen, setOptionsOpen] = useState(false),
    [debug, setDebug] = useState(false),
    [mapScale, setMapScale] = useState(100),
    [toast, setToast] = useState(''),
    [handbook, setHandbook] = useState(handbookOnStart),
    [catalog, setCatalog] = useState(false),
    [logOpen, setLogOpen] = useState(false);
  return {
    optionsOpen,
    setOptionsOpen,
    debug,
    setDebug,
    mapScale,
    setMapScale,
    toast,
    setToast,
    handbook,
    setHandbook,
    catalog,
    setCatalog,
    logOpen,
    setLogOpen,
  };
}

export function useAppUi() {
  const view = useViewOptions(),
    hover = useHover(),
    nav = useNavigation(),
    panels = usePanels();
  const select = (s: Selection) => {
    hover.setHoveredRoute(null);
    hover.setHoveredBlock(null);
    hover.setHoveredLever(null);
    nav.setSelection(s);
    nav.setMode('select');
    nav.setTab('betrieb');
  };
  const notify = (message: string) => {
    panels.setToast(message);
    window.setTimeout(() => panels.setToast(''), 4500);
  };
  return { view, hover, nav, panels, select, notify };
}

export type AppUi = ReturnType<typeof useAppUi>;
