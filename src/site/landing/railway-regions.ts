import { railwayCodes } from '../../shared/railways';
import type { Mark } from '../../rendering/lettering/ownership/marks';
import type borders from '../../shared/germany-1920.json';

export type Region = {
  id: Exclude<keyof typeof borders, 'other' | 'hessen'>;
  name: string;
  administration: string;
  description: string;
  remark: string;
  mark?: Mark;
  initials: string;
  color: string;
  point: [number, number];
  badge: [number, number];
  playable?: boolean;
};

export const regions: Region[] = [
  {
    id: 'preussen',
    remark:
      'Hier in Preußen beginnt Ihr Dienst. Die Uhr geht richtig. Ich habe sie geprüft.',
    name: 'Preußen',
    administration: 'Königlich Preußische Eisenbahn-Verwaltung',
    description:
      'Hier übernimmst du den Rangierdienst der K.P.E.V. Preußen und Hessen führen ihre gemeinsame Bahnverwaltung weiter.',
    mark: 'preussenLoco',
    initials: railwayCodes.preussen,
    color: '#003153',
    point: [354, 224],
    badge: [354, 224],
    playable: true,
  },
  {
    id: 'bayern',
    remark:
      'Ein bayerischer Bierwagen. Das Siegel bleibt dran, auch wenn Sie Durst haben.',
    name: 'Bayern',
    administration: 'Königlich Bayerische Staatseisenbahnen',
    description:
      'Seit 1909 gehören auch die Pfälzischen Eisenbahnen zur bayerischen Staatsbahn. Die Pfalz liegt westlich des Rheins.',
    mark: 'bayern',
    initials: railwayCodes.bayern,
    color: '#9eb6c4',
    point: [245, 441],
    badge: [251, 451],
  },
  {
    id: 'sachsen',
    remark:
      'Sachsen, sagen Sie? Schauen Sie aufs Wappen. Der Name allein hilft Ihnen hier wenig.',
    name: 'Sachsen',
    administration: 'Königlich Sächsische Staatseisenbahnen',
    description:
      'Die sächsische Staatsbahn hat ihre Heimat im Freistaat Sachsen. Weiter nordwestlich liegt die gleichnamige preußische Provinz.',
    mark: 'sachsen',
    initials: railwayCodes.sachsen,
    color: '#b7b982',
    point: [302, 319],
    badge: [335, 393],
  },
  {
    id: 'wuerttemberg',
    remark:
      'Mitten in Württemberg ein Stück Preußen. Ja, Sie halten die Karte richtig herum.',
    name: 'Württemberg',
    administration: 'Königlich Württembergische Staats-Eisenbahnen',
    description:
      'Württemberg liegt zwischen Baden und Bayern. Die Hohenzollernschen Lande im Südwesten gehören zu Preußen.',
    mark: 'wuerttemberg',
    initials: railwayCodes.wuerttemberg,
    color: '#c99481',
    point: [149, 439],
    badge: [145, 420],
  },
  {
    id: 'baden',
    remark:
      'Bis an den Bodensee, gewiss. Aber der Wagen ist für Mannheim bestimmt.',
    name: 'Baden',
    administration: 'Badische Staatseisenbahnen',
    description:
      'Die badische Hauptbahn folgt von Mannheim aus dem Oberrhein nach Süden und führt über Basel bis nach Konstanz am Bodensee.',
    mark: 'baden',
    initials: railwayCodes.baden,
    color: '#dbb461',
    point: [86, 475],
    badge: [25, 514],
  },
  {
    id: 'mecklenburg',
    remark:
      'Schwerin oder Strelitz? Der Herr am Schalter hätte es gern etwas genauer.',
    name: 'Mecklenburg',
    administration: 'Mecklenburgische Friedrich-Franz-Eisenbahn',
    description:
      'Die Friedrich-Franz-Eisenbahn gehört zu Mecklenburg-Schwerin. Die Karte zeigt auch das benachbarte Mecklenburg-Strelitz.',
    initials: 'M.F.F.E.',
    color: '#b4a1b0',
    point: [258, 153],
    badge: [272, 56],
  },
  {
    id: 'oldenburg',
    remark: 'Birkenfeld finden Sie weiter südlich. Viel weiter. Ich warte.',
    name: 'Oldenburg',
    administration: 'Großherzoglich Oldenburgische Eisenbahn',
    description:
      'Oldenburgs Kernland liegt an der Nordsee. Die Landesteile Lübeck und Birkenfeld liegen weit davon entfernt.',
    initials: 'G.O.E.',
    color: '#c68e73',
    point: [122, 184],
    badge: [45, 98],
  },
];

export const availability = (region: Region) =>
  region.playable ? 'Spielbar' : 'Ausblick';
