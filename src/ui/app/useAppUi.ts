import { useVoiceOption } from '../radio/voice-option';
import type { MapPick, PointerAction } from '../../rendering/world-view-types';
import { useCallback, useRef, useState } from 'react';
import {
  setShadowsEnabled,
  shadowsEnabled,
} from '../../rendering/three/shadow-option';
import {
  setSteamEnabled,
  steamEnabled,
} from '../../rendering/steam/steam-option';
import { handbookOnStart } from './handbook-start';
import {
  setTreeDetail,
  treeDetail,
} from '../../rendering/trees/tree-detail-option';
import type { TreeDetail } from '../../rendering/trees/tree-detail-option';
import type { PauseReason } from './pause-guard';
import { useHeldShift } from '../keyboard/useHeldShift';
import type { IndustryId, Selection } from '../../shared/types';
import type { RouteOption } from '../../simulation/detected-routes';

export type ServiceDialog =
  'timetable' | 'orders' | 'cashbook' | 'transfers' | null;
export type MapMode = 'select' | 'route' | 'pick';
export type MapPicker = {
  pick: (p: MapPick) => void;
  preview?: (p: MapPick) => PointerAction | null;
} | null;
export type TrafficTab = 'freight' | 'passenger' | 'through';
export type OrdersTab = 'transports' | 'wagons';

function useShadows() {
  const [shadows, setShadows] = useState(shadowsEnabled);
  return {
    shadows,
    setShadows: (enabled: boolean) => {
      setShadowsEnabled(enabled);
      setShadows(enabled);
    },
  };
}

function useTrees() {
  const [trees, setTrees] = useState(treeDetail);
  return {
    trees,
    setTrees: (detail: TreeDetail) => {
      setTreeDetail(detail);
      setTrees(detail);
    },
  };
}

function useSteam() {
  const [steam, setSteam] = useState(steamEnabled);
  return {
    steam,
    setSteam: (enabled: boolean) => {
      setSteamEnabled(enabled);
      setSteam(enabled);
    },
  };
}

function useCouplerMarks() {
  const [showCouplers, setShowCouplers] = useState(true);
  return { showCouplers, setShowCouplers };
}

function useViewOptions() {
  const [showRoutes, setShowRoutes] = useState(true),
    [showSignals, setShowSignals] = useState(true),
    [showTrackNames, setShowTrackNames] = useState(false),
    [showSelectionFrames, setShowSelectionFrames] = useState(true),
    [showBlocks, setShowBlocks] = useState(false),
    [showJourneyTargets, setShowJourneyTargets] = useState(true),
    [showLoadingZones, setShowLoadingZones] = useState(true),
    [showTrackAreas, setShowTrackAreas] = useState(true);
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
    showLoadingZones,
    setShowLoadingZones,
    showTrackAreas,
    setShowTrackAreas,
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
  const [selection, setSelection] = useState<Selection>(null),
    [mode, setMode] = useState<MapMode>('select'),
    [picker, setPicker] = useState<MapPicker>(null),
    [trafficTab, setTrafficTab] = useState<TrafficTab>('freight'),
    [ordersTab, setOrdersTab] = useState<OrdersTab>('transports');
  return {
    selection,
    setSelection,
    mode,
    setMode,
    picker,
    setPicker,
    trafficTab,
    setTrafficTab,
    ordersTab,
    setOrdersTab,
  };
}

function useHandbook() {
  const [handbookSection, setHandbookSection] = useState<string | null>(null);
  const [handbook, setHandbook] = useState(false),
    startHandbook = useRef(handbookOnStart());
  return {
    handbook,
    setHandbook,
    handbookSection,
    setHandbookSection,
    openStartHandbook: () => {
      if (startHandbook.current) setHandbook(true);
      startHandbook.current = false;
    },
  };
}

function usePanels() {
  const [optionsOpen, setOptionsOpen] = useState(false),
    [debug, setDebug] = useState(false),
    [mapScale, setMapScale] = useState(100),
    [following, setFollowing] = useState<string | null>(null),
    [toast, setToast] = useState(''),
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
    ...useHandbook(),
    catalog,
    setCatalog,
    logOpen,
    setLogOpen,
    ...useDialogs(),
    ...useRadioPanel(),
    ...usePauseHint(),
  };
}

function usePauseHint() {
  const [pauseHint, setPauseHint] = useState<PauseReason | null>(null),
    [mapReady, setMapReady] = useState(false);
  const mapLoaded = (paused: boolean) => {
    if (!mapReady && paused) setPauseHint('start');
    setMapReady(true);
  };
  return { pauseHint, setPauseHint, mapReady, mapLoaded };
}

function useRadioPanel() {
  const [radioRead, setRadioRead] = useState<number | null>(null);
  const [radioSeen, setRadioSeen] = useState<number[]>([]);
  const markRadioSeen = useCallback(
    (ids: number[]) =>
      setRadioSeen((seen) => [...new Set([...seen, ...ids])].slice(-200)),
    [],
  );
  return { radioRead, setRadioRead, radioSeen, markRadioSeen };
}

function useDialogs() {
  const [transferLocomotiveId, setTransferLocomotiveId] = useState<
    string | null
  >(null);
  const [industryDialog, setIndustryDialog] = useState<IndustryId | null>(null),
    [serviceDialog, setServiceDialog] = useState<ServiceDialog>(null),
    [dayEnd, setDayEnd] = useState(false),
    [emergency, setEmergency] = useState(false);
  return {
    industryDialog,
    setIndustryDialog,
    serviceDialog,
    setServiceDialog,
    dayEnd,
    setDayEnd,
    emergency,
    setEmergency,
    transferLocomotiveId,
    setTransferLocomotiveId,
  };
}

export function useAppUi() {
  const view = {
      ...useViewOptions(),
      ...useCouplerMarks(),
      ...useVoiceOption(),
      ...useShadows(),
      ...useSteam(),
      ...useTrees(),
    },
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
  };
  const notify = (message: string) => {
    panels.setToast(message);
    window.setTimeout(() => panels.setToast(''), 4500);
  };
  return { view, hover, nav, panels, select, notify };
}

export type AppUi = ReturnType<typeof useAppUi>;
