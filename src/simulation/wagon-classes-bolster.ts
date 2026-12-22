import {
  BAY339_MODEL,
  BAY339_CAB_MODEL,
  BAY339_LENGTH,
  BAY339_EXTENSION,
} from '../shared/bay339';
import type { WagonDraft } from './wagon-classes';
export const bolsterWagons: WagonDraft[] = [false, true].map((cab) => ({
  key: cab ? 'hhcab' : 'hh',
  shape: 'bolster',
  mark: 'HH',
  name: `Langholzwagen (Drehschemelpaar${cab ? ' mit Bremserhaus' : ''})`,
  model: `HH · Langholzwagen (Drehschemelpaar${cab ? ' mit Bremserhaus' : ''})`,
  group: 'Güter',
  since: 1913,
  axles: 4,
  length: cab ? 19.33 : 18.6,
  weight: cab ? 19.5 : 19,
  capacity: 30,
  loads: ['Langholz'],
  cab: cab ? 'always' : 'none',
  ...(cab ? {} : { brakeAlternative: 'hhcab' }),
  pattern: 'A5',
  assumed: [],
  info: `Zwei Drehschemelwagen als unteilbare HH-Einheit für gemeinsame Langholzladung. ${cab ? 'Ein Bremserhaus am äußeren Ende.' : 'Ohne Bremserhaus.'} Einzelwagen: 9,30 m und 4,50 m Achsstand, mit Bremserhaus 10,03 m. H erst ab 1924.`,
  goods: [{ commodity: 'Rundholz', amount: 30, duration: 180 }],
}));

export const bay339Wagons: WagonDraft[] = [false, true].map((cab) => ({
  key: cab ? 'bay339cab' : 'bay339',
  shape: 'bolster',
  mark: 'Hrz',
  name:
    'Drehschemelpaar · Blatt 339 ' + (cab ? 'mit' : 'ohne') + ' Bremserhaus',
  model: cab ? BAY339_CAB_MODEL : BAY339_MODEL,
  group: 'Güter',
  since: 1888,
  axles: 4,
  length: 2 * BAY339_LENGTH + (cab ? BAY339_EXTENSION : 0),
  weight: cab ? 13.85 : 12.8,
  capacity: 20,
  loads: ['Langholz'],
  cab: cab ? 'always' : 'none',
  ...(cab ? {} : { brakeAlternative: 'bay339cab' }),
  pattern: 'Blatt 339',
  assumed: [],
  info:
    'Zwei bayerische Drehschemelwagen für eine gemeinsame Rundholzladung. Das Paar bleibt beim Rangieren zusammen. ' +
    (cab
      ? 'Ein Bremser bedient die Handbremse am äußeren Ende.'
      : 'Beide Wagen sind ungebremst.'),
  goods: [{ commodity: 'Rundholz', amount: 20, duration: 120 }],
}));
