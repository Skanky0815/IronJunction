import { developmentLevel, tutorialActive } from '../../test-levels/requested';
import { useDisplayOptions } from './display-options';
import { useStoredBoolean } from './stored-boolean';
import { useVoiceOption } from '../radio/voice-option';
import { useSoundOption } from '../sound/sound-option';
import type { MapPick, PointerAction } from '../../rendering/world-view-types';
import { useCallback, useState } from 'react';
import {
  setShadowsEnabled,
  shadowsEnabled,
} from '../../rendering/three/shadow-option';
import {
  setSteamEnabled,
  steamEnabled,
} from '../../rendering/steam/steam-option';
import { useMenu } from '../menu/useMenu';
import {
  setTreeDetail,
  treeDetail,
} from '../../rendering/trees/tree-detail-option';
import type { TreeDetail } from '../../rendering/trees/tree-detail-option';
import type { PauseReason } from './pause-guard';
import { useHeldShift } from '../keyboard/useHeldShift';
import { industry } from '../../simulation/industries';
import type {
  GameState,
  IndustryId,
  Selection,
  LeverHover,
} from '../../shared/types';
import type { RouteOption } from '../../simulation/detected-routes';

export type ServiceDialog =
  | 'timetable'
  | 'orders'
  | 'cashbook'
  | 'transfers'
  | 'line'
  | 'templates'
  | null;
export type LinePick =
  { kind: 'train'; id: string } | { kind: 'station'; id: string } | null;
export type MapMode = 'select' | 'route' | 'pick';
export type MapPicker = {
  pick: (p: MapPick) => void;
  preview?: (p: MapPick) => PointerAction | null;
} | null;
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
  const [showCouplers, setShowCouplers] = useStoredBoolean(
    'showCouplers',
    true,
  );
  return { showCouplers, setShowCouplers };
}

function useHoverOptions() {
  const [showRoutes, setShowRoutes] = useStoredBoolean('showRoutes', true);
  const [showSignals, setShowSignals] = useStoredBoolean('showSignals', true);
  const [showSelectionFrames, setShowSelectionFrames] = useStoredBoolean(
    'showSelectionFrames',
    true,
  );
  return {
    showRoutes,
    setShowRoutes,
    showSignals,
    setShowSignals,
    showSelectionFrames,
    setShowSelectionFrames,
  };
}

function useOverlayOptions() {
  const [showBlocks, setShowBlocks] = useStoredBoolean('showBlocks', false);
  const [showJourneyTargets, setShowJourneyTargets] = useStoredBoolean(
    'showJourneyTargets',
    true,
  );
  const [showLoadingZones, setShowLoadingZones] = useStoredBoolean(
    'showLoadingZones',
    true,
  );
  const [showTrackAreas, setShowTrackAreas] = useStoredBoolean(
    'showTrackAreas',
    true,
  );
  return {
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

function useViewOptions() {
  const [showTrackNames, setShowTrackNames] = useStoredBoolean(
    'showTrackNames',
    false,
  );
  return {
    showNumbers: useHeldShift(),
    showTrackNames,
    setShowTrackNames,
    ...useHoverOptions(),
    ...useOverlayOptions(),
  };
}

function useHover() {
  const [hoveredRoute, setHoveredRoute] = useState<RouteOption | null>(null),
    [hoveredBlock, setHoveredBlock] = useState<string | null>(null),
    [hoveredLever, setHoveredLever] = useState<LeverHover>(null);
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
    [ordersTab, setOrdersTab] = useState<OrdersTab>('transports');
  return {
    selection,
    setSelection,
    mode,
    setMode,
    picker,
    setPicker,
    ordersTab,
    setOrdersTab,
  };
}

function useHandbook() {
  const [handbookSection, setHandbookSection] = useState<string | null>(null);
  const [handbook, setHandbook] = useState(false);
  return { handbook, setHandbook, handbookSection, setHandbookSection };
}

function usePanels(state: GameState | null) {
  const [optionsOpen, setOptionsOpen] = useState(false),
    [debug, setDebug] = useStoredBoolean('debug', false),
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
    ...useDialogs(state),
    ...useRadioPanel(),
    ...usePauseHint(),
  };
}

function usePauseHint() {
  const [pauseHint, setPauseHint] = useState<PauseReason | null>(null),
    [mapReady, setMapReady] = useState(false);
  const mapLoaded = (paused: boolean) => {
    if (!mapReady && paused && !(developmentLevel() || tutorialActive()))
      setPauseHint('start');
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

type TransferSelection = string | null;
function useDialogs(state: GameState | null) {
  const [transferLocomotiveId, setTransferLocomotiveId] =
    useState<TransferSelection>(null);
  const [industryDialog, setIndustryDialog] = useState<IndustryId | null>(null),
    [serviceDialog, setServiceDialog] = useState<ServiceDialog>(null),
    [linePick, setLinePick] = useState<LinePick>(null),
    [dayEnd, setDayEnd] = useState(false),
    [emergency, setEmergency] = useState(false);
  const openIndustry = (id: IndustryId | null) => {
    const target = id && state ? industry(id, state) : null;
    if (!target?.external) return setIndustryDialog(target?.id ?? null);
    setIndustryDialog(null);
    setServiceDialog('line');
    setLinePick({ kind: 'station', id: target.id });
  };
  return {
    industryDialog,
    setIndustryDialog: openIndustry,
    linePick,
    setLinePick,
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

export function useAppUi(state: GameState | null) {
  const view = {
      ...useViewOptions(),
      ...useCouplerMarks(),
      ...useVoiceOption(),
      ...useSoundOption(),
      ...useShadows(),
      ...useSteam(),
      ...useTrees(),
      ...useDisplayOptions(),
    },
    hover = useHover(),
    nav = useNavigation(),
    panels = usePanels(state),
    menu = useMenu();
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
  return { view, hover, nav, panels, menu, select, notify };
}

export type AppUi = ReturnType<typeof useAppUi>;
