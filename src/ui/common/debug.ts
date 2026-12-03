import { createContext, useContext } from 'react';

const withoutTimetable = () =>
  typeof window !== 'undefined' &&
  new URLSearchParams(window.location.search).get('fahrplan') === 'aus';

export const DEV_TOOLS = import.meta.env.DEV || withoutTimetable();

export const DebugMode = createContext(DEV_TOOLS);

export const useDebug = () => useContext(DebugMode);
