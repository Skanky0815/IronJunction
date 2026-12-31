import {
  bunker,
  QUARRY_CHUTE_REACH,
  shedRamp,
  villageRamp,
  type LoadingPlan,
} from '../loading-kit';
export const sawZone = { from: 37, to: 80 };
export const shedZone = { from: 16, to: 64 };
export const TOWN_COAL_ZONE_LENGTH = 21;
export const falkenriedLoading: LoadingPlan = {
  saw: {
    approach: 'Zum',
    plate: 'Entladung · Stückgut',
    boardCrane: { offset: 110, reach: 10, plate: 'Holzkran · Schnittholz' },
    marker: 'stones',
    bounds: { kind: 'end', ...sawZone },
    hint: 'im Stückgutbereich Richtung Prellbock',
  },
  sawLogs: {
    approach: 'Zum',
    plate: 'Ladestelle · Rundholz',
    marker: 'stones',
    bounds: { kind: 'end', from: 2, to: 120 },
    hint: 'in den letzten 120 m, 2 m vor Gleisende frei',
  },
  goodsShed: {
    approach: 'Zum',
    plate: 'Ladestelle · Güterschuppen',
    ramp: shedRamp,
    bounds: { kind: 'end', ...shedZone },
    hint: 'am Güterschuppen oder an seiner Rampe',
  },
  townCoal: {
    approach: 'Zur',
    plate: 'Ladestraße · Kohle',
    loadingCrew: true,
    bounds: { kind: 'end', from: 4, to: 4 + TOWN_COAL_ZONE_LENGTH },
    hint: 'an der Ladestraße zwischen Weiche und Rampe',
  },
  freeRamp: {
    approach: 'Zur',
    plate: 'Freiladerampe',
    loadingCrew: true,
    ramp: villageRamp,
    bounds: { kind: 'start', from: 8, to: 48 },
    hint: 'zwischen den Markierungen der Rampenkante',
  },
  mine: {
    approach: 'Zum',
    plate: 'Ladestelle · Schotterwerk',
    markerOffset: 3.3,
    bounds: { kind: 'chute', offset: 100, reach: QUARRY_CHUTE_REACH },
    hint: 'unter der Schütte',
    message: 'Wagen unter dem mittleren Auslauf des Schotterwerks aufstellen.',
  },
  coal: {
    plate: 'Entladestelle · Bw-Kohle',
    role: 'fireman',
    bounds: { kind: 'crane', crane: 'bw' },
    hint: 'am Kohlekran',
    message: bunker,
  },
};
