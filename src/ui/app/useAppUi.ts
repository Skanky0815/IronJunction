import type { MapPick } from '../../rendering/world-view-types';
import { useState } from 'react';
import { handbookOnStart } from './handbook-start';
import { useHeldShift } from '../keyboard/useHeldShift';
import type { IndustryId, Selection } from '../../shared/types';
import type { RouteOption } from '../../simulation/detected-routes';

export type InspectorTab = 'betrieb' | 'fahrzeuge';
export type ServiceDialog = 'timetable' | 'orders' | 'cashbook' | null;
export type MapMode = 'select' | 'route' | 'pick';
export type MapPicker = { pick: (p: MapPick) => void } | null;
export type TrafficTab = 'freight' | 'passenger' | 'through';
export type OrdersTab = 'transports' | 'wagons';

function useViewOptions() {
  const [showRoutes, setShowRoutes] = useState(true),
    [showSignals, setShowSignals] = useState(true),
    [showTrackNames, setShowTrackNames] = useState(false),
    [showSelectionFrames, setShowSelectionFrames] = useState(true),
    [showBlocks, setShowBlocks] = useState(false),
    [showJourneyTargets, setShowJourneyTargets] = useState(true);
  const showNumbers = useHeldShift();
  return {
    showNumbers,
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
    [picker, setPicker] = useState<MapPicker>(null),
    [tab, setTab] = useState<InspectorTab>('betrieb'),
    [trafficTab, setTrafficTab] = useState<TrafficTab>('freight'),
    [ordersTab, setOrdersTab] = useState<OrdersTab>('transports');
  return {
    selection,
    setSelection,
    mode,
    setMode,
    picker,
    setPicker,
    tab,
    setTab,
    trafficTab,
    setTrafficTab,
    ordersTab,
    setOrdersTab,
  };
}

function usePanels() {
  const [optionsOpen, setOptionsOpen] = useState(false),
    [debug, setDebug] = useState(false),
    [mapScale, setMapScale] = useState(100),
    [following, setFollowing] = useState<string | null>(null),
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
    following,
    setFollowing,
    toast,
    setToast,
    handbook,
    setHandbook,
    catalog,
    setCatalog,
    logOpen,
    setLogOpen,
    ...useDialogs(),
  };
}

function useDialogs() {
  const [industryDialog, setIndustryDialog] = useState<IndustryId | null>(null),
    [serviceDialog, setServiceDialog] = useState<ServiceDialog>(null);
  return { industryDialog, setIndustryDialog, serviceDialog, setServiceDialog };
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
    panels.setServiceDialog(null);
    panels.setIndustryDialog(null);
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
