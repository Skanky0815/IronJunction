import { regionalGoods } from './wagon-classes-regional';
import { milkWagons } from './milk-wagons';
import { elCoveredWagons, elHoppers, elOpenWagons } from './wagon-classes-el';
import { A2_MODEL } from '../shared/a2';
import { saxonN } from '../shared/saxon-n';
import { a1Wagons } from './wagon-classes-a1';
import { saxA7Styles } from '../shared/saxon-a7';
import { a10Wagons } from './wagon-classes-a10';
import { saxA6Styles } from '../shared/saxon-a6';
import { saxA8Styles } from '../shared/saxon-a8';
import { saxonTankTypes } from '../shared/saxon-tanks';
import { BAY243 } from '../shared/bay243';
import {
  coveredFreight,
  freightLoad,
  mineralFreight,
  highSideFreight,
  stakeFreight,
} from './wagon-cargo';
import { workVariants } from '../shared/work-wagon-variants';
import { OT_GEOMETRY as OT } from '../shared/ot-geometry';
import { gmlWagons } from './wagon-classes-gml';
import { iic13Wagon } from './wagon-classes-iic13';
import { fischwagenWagon } from './wagon-classes-fischwagen';
import { pfwWagon } from './wagon-classes-pfw';
import { ssmlWagons } from './wagon-classes-ssml';
import {
  bay310Wagons,
  bay309Wagons,
  bay313Wagons,
  kaiserstuhlWagons,
  sax416Wagons,
  saxonCoveredWagons,
  sax349Wagons,
  saxonOpenWagons,
  bay349WagonClass,
  bay358WagonClass,
  bay351WagonClass,
  bay356WagonClass,
  flatWagons,
  railWagon,
  saxonWagons,
} from './wagon-classes-flat';
import { bolsterWagons, bay339Wagons } from './wagon-classes-bolster';
import type { WagonDraft } from './wagon-classes';

type Spec = Omit<WagonDraft, 'group' | 'assumed' | 'model'> & {
  assumed?: string[];
  model?: string;
};

const goods = (spec: Spec): WagonDraft => ({
  ...spec,
  model: spec.model ?? `${spec.mark} · ${spec.name}`,
  group: 'Güter',
  assumed: spec.assumed ?? [],
});

const nm = goods({
  key: 'nm',
  axleBase: 4.5,
  shape: 'refrigerated',
  mark: 'Nm',
  name: 'Kühlwagen',
  since: 1900,
  axles: 2,
  length: 8.8,
  weight: 12,
  capacity: 15,
  loads: ['Bier', 'Milch', 'Seefisch', 'Fleisch'],
  cab: 'always',
  goods: [
    { commodity: 'Seefisch', amount: 15, duration: 5760 },
    freightLoad('Fleisch', 15, 6),
    freightLoad('Rohmilch', 12, 6),
    freightLoad('Trinkmilch', 12, 6),
    freightLoad('Käse', 12, 6),
  ],
  info: 'Isolierter Privatwagen mit innen befülltem Eiskasten und zweiflügeligen Ladetüren. Im Spiel bringt er Fisch vom Westhafen zum Güterschuppen.',
  assumed: ['Eigengewicht'],
});
const a7 = goods({
  key: 'kr',
  pattern: 'A7',
  shape: 'lidded',
  mark: 'Kr',
  name: 'Klappdeckelwagen',
  since: 1913,
  axleBase: 3,
  axles: 2,
  length: 6.6,
  weight: 9.5,
  capacity: 15,
  loads: ['Kalk', 'Zement', 'Düngesalze'],
  goods: [freightLoad('Gebrannter Kalk', 15, 4)],
  cab: 'optional',
  withCab: { length: 7.3, weight: 10.3, assumed: [], axleBase: 3.3 },
  info: 'Verbandsbauart A7 aus der preußischen Bauart II d 4. Die Deckel schützen losen Kalk vor Nässe und Sonne.',
});
const a6 = goods({
  key: 'omku',
  pattern: 'A6',
  shape: 'open',
  mark: 'Omk[u]',
  name: 'Eiserner Kohlenwagen',
  since: 1913,
  axles: 2,
  axleBase: 3,
  length: 6.6,
  weight: 7.3,
  withCab: { length: 7.3, weight: 8.6, assumed: [], axleBase: 3.3 },
  capacity: 15,
  loads: ['Kohle', 'Schotter'],
  goods: mineralFreight(15, 90, 150),
  cab: 'optional',
  info: 'Kurzer eiserner Kohlenwagen mit schwenkbaren Stirnwänden. Liefert Kohle ans Bw und holt Schotter am Schotterwerk. Die gebremste Ausführung hat ein einseitig offenes Bremserhaus.',
});
export const goodsWagons: WagonDraft[] = [
  ...gmlWagons,
  goods({
    key: 'g',
    pattern: 'A2',
    shape: 'covered',
    mark: 'G',
    name: 'Gedeckter Güterwagen',
    model: A2_MODEL,
    axleBase: 4.5,
    since: 1910,
    axles: 2,
    length: 9.3,
    withCab: { length: 9.6, weight: 10.1, assumed: ['Eigengewicht'] },
    weight: 9.3,
    capacity: 15,
    loads: ['Stückgut', 'Getreide', 'Zollgut', 'nässeempfindliches Gut'],
    cab: 'optional',
    info: 'Verbandsbauart A2, mit über 120.000 Stück der häufigste Wagen der Zeit. Für alles, was trocken und sicher reisen muss. Er fasst bis zu 10 t Stückgut oder 15 t Getreidesäcke.',
    goods: coveredFreight(10, 75, 4, 15),
  }),
  ...a1Wagons,
  ...a10Wagons,
  goods({
    key: 'otmmk',
    shape: 'high-open',
    mark: 'Otmmk',
    name: 'Hochbordwagen mit Seitenklappen',
    since: 1905,
    axleBase: 4.5,
    axles: 2,
    length: 9.1,
    weight: 10.8,
    capacity: 20,
    loads: ['Kohle', 'Koks', 'Schotter'],
    cab: 'always',
    info: 'Hoher Kohlenwagen mit Bremserhaus, paarigen oberen Eisentüren und darunterliegenden Holzklappen. Für Schüttgut mit seitlicher Entladung.',
    assumed: ['Gebaut ab', 'Eigengewicht', 'Ladegewicht', 'Achsstand'],
    goods: highSideFreight(),
  }),
  goods({
    key: 'ot',
    shape: 'hopper',
    mark: 'Ot',
    name: 'Selbstentladewagen',
    pattern: 'II c 12',
    since: 1906,
    axles: 2,
    axleBase: OT.axleBase,
    length: OT.length,
    weight: 6.5,
    capacity: OT.capacity,
    loads: ['Kohle', 'Erz', 'Kalkstein', 'Schotter', 'Kies'],
    cab: 'none',
    info: 'Preußischer eiserner Kohlentrichterwagen ohne Bremse. Vier Bodenklappen geben das Schüttgut zwischen den Schienen frei.',
    assumed: ['Gebaut ab', 'Eigengewicht'],
    goods: mineralFreight(OT.capacity, 75, 125),
  }),
  goods({
    key: 'smlru',
    pattern: 'A4',
    shape: 'stake',
    mark: 'Sml (Ru)',
    name: 'Rungenwagen',
    since: 1913,
    axles: 2,
    length: 12.2,
    weight: 9.9,
    capacity: 15,
    loads: ['Bretter', 'Schnittholz', 'Fahrzeuge', 'Stückgut'],
    cab: 'optional',
    info: 'Verbandsbauart A4 mit Rungen für Bretter und Schnittholz. Das Gattungszeichen R gilt erst ab 1914.',
    goods: stakeFreight(),
  }),
  ...flatWagons,
  ...saxonWagons,
  ...bay310Wagons,
  ...bay309Wagons,
  ...bay313Wagons,
  ...kaiserstuhlWagons,
  ...sax416Wagons,
  ...saxonCoveredWagons,
  ...elCoveredWagons,
  ...elOpenWagons,
  ...elHoppers,
  ...sax349Wagons,
  ...saxonOpenWagons,
  bay349WagonClass,
  bay358WagonClass,
  bay351WagonClass,
  bay356WagonClass,
  railWagon,
  ...ssmlWagons,
  ...bolsterWagons,
  ...bay339Wagons,
  a8(false),
  ...regionalGoods(a8(false)),
  a8(true),
  ...saxA8Styles.map(({ key, number, model }) => ({
    ...a8(true),
    key,
    model,
    mark: 'Vemgz',
    name: 'Sächsischer Verschlagwagen ' + number,
    pattern: 'A8 · Sachsen ' + number,
    info: 'Doppelstöckiger Verschlagwagen für bis zu 15 t Vieh. Die Handbremse wirkt bei besetztem Bremserhaus.',
  })),
  a6,
  ...saxA6Styles.map(({ key, number, cab, model }): WagonDraft => ({
    ...a6,
    ...(cab ? a6.withCab : {}),
    withCab: undefined,
    key,
    model,
    mark: 'Omk(u)',
    name: 'Sächsischer Kohlenwagen ' + number,
    pattern: 'A6 · Sachsen ' + number,
    cab: cab ? 'always' : 'none',
    info:
      'Für 15 t Kohle oder Schotter. ' +
      (cab
        ? 'Die Handbremse im offenen Bremserhaus braucht einen Bremser.'
        : 'Ungebremst ohne Bremserhaus.'),
  })),
  a7,
  ...saxA7Styles.map(({ key, number, cab, model }): WagonDraft => ({
    ...a7,
    ...(cab ? a7.withCab : {}),
    withCab: undefined,
    key,
    model,
    mark: 'Km',
    name: 'Sächsischer Klappdeckelwagen ' + number,
    pattern: 'A7 · Sachsen ' + number,
    cab: cab ? 'always' : 'none',
    info:
      'Sechs Deckel schützen 15 t gebrannten Kalk vor Nässe. ' +
      (cab
        ? 'Die Handbremse braucht einen Bremser.'
        : 'Ungebremst ohne Bremserhaus.'),
  })),
  nm,
  ...milkWagons,
  ...saxonN.map(({ key, model, owner, number }): WagonDraft => ({
    ...nm,
    key,
    model,
    mark: 'N',
    name: 'Wärmeschutzwagen ' + owner,
    pattern: 'Sachsen · ' + owner + ' ' + number,
    since: 1920,
    assumed: ['Gebaut ab', 'Eigengewicht', 'Ladegewicht', 'Länge', 'Achsstand'],
    info: 'Isolierter Privatwagen für bis zu 15 t Seefisch oder Fleisch und 12 t Milch oder Käse. Die Handbremse wirkt nur mit Bremser.',
  })),
  goods({
    key: 'kessel',
    shape: 'tank',
    mark: 'P',
    name: 'Kesselwagen (Privatwagen)',
    since: 1880,
    axles: 2,
    length: 9.2,
    weight: 10.1,
    capacity: 15,
    loads: ['Petroleum', 'Teer', 'Spiritus', 'Wein', 'Melasse'],
    goods: [freightLoad('Petroleum', 15, 4), freightLoad('Teer', 15, 6)],
    cab: 'optional',
    info: 'Kesselwagen gehörten fast immer Versendern und liefen als Privatwagen. Ein eigenes Gattungszeichen gab es vor 1920 nicht.',
    assumed: ['Gebaut ab', 'Länge über Puffer'],
  }),
  ...saxonTankTypes.map(({ key, name, model, since, cab }) =>
    goods({
      key,
      name,
      model,
      since,
      mark: 'P',
      shape: 'tank',
      axles: 2,
      axleBase: 4.5,
      length: cab ? 9.9 : 9.2,
      weight: cab ? 10.9 : 10.1,
      capacity: 15,
      loads:
        key === 'saxSpirit' || key === 'saxLoebtau'
          ? ['Spiritus', 'Petroleum', 'Teer']
          : ['Petroleum', 'Teer'],
      goods: [freightLoad('Petroleum', 15, 4), freightLoad('Teer', 15, 6)],
      cab: cab ? 'always' : 'none',
      info: 'Sächsischer Privatkesselwagen für Flüssigkeiten. Im Spiel fasst er 15 t Petroleum oder Teer.',
      assumed: [
        'Gebaut ab',
        'Länge über Puffer',
        'Achsstand',
        'Eigengewicht',
        'Ladegewicht',
      ],
    }),
  ),
  ...workVariants.map(({ key, model, stand }) =>
    goods({
      key,
      model,
      shape: 'open',
      mark: 'X',
      name: model.slice('X · '.length),
      since: 1890,
      axles: 2,
      length: 7,
      weight: 6,
      capacity: 10,
      loads: ['Schotter', 'Schwellen', 'Bahnmaterial'],
      goods: [{ commodity: 'Schotter', amount: 10, duration: 60 }],
      cab: stand === 'house' ? 'always' : 'none',
      info:
        'Kurzer Niederbordwagen für den Bahndienst. ' +
        (stand === 'plain'
          ? 'Diese Ausführung hat keine Handbremse.'
          : stand === 'house'
            ? 'Der Bremser bedient die Handbremse im geschlossenen Haus.'
            : 'Der Bremser bedient die Handbremse auf der offenen Bühne.'),
      assumed: ['Gebaut ab', 'Länge über Puffer', 'Eigengewicht'],
    }),
  ),
  goods({
    key: 'pwg',
    shape: 'van',
    mark: 'Pwg',
    name: 'Packwagen für Güterzüge',
    since: 1914,
    axles: 2,
    length: 8.5,
    weight: 10.8,
    capacity: 4,
    loads: ['Zugführer', 'Stückgut'],
    cab: 'none',
    info: 'Preußische Bauart II a 13a (Pwg Pr 14) mit Dachkanzel für den Zugführer. Im Durchgangsgüterzug direkt hinter der Lok, mit dem Dienstabteil zur Lok.',
  }),
  goods({
    key: 'bay243',
    model: BAY243.model,
    shape: 'van',
    mark: 'Pg',
    name: 'Pwg Bay 06 · Blatt 243.1',
    pattern: 'Blatt 243.1',
    since: 1906,
    axles: 2,
    axleBase: BAY243.axleBase,
    length: BAY243.length,
    weight: 10.8,
    capacity: 4,
    loads: ['Zugführer', 'Stückgut'],
    cab: 'none',
    assumed: ['Eigengewicht', 'Ladegewicht'],
    info: 'Bayerischer Güterzugbegleitwagen mit Dachkanzel und Handbremse. Direkt hinter Lok oder Tender einreihen. Keine eigenen Frachtaufträge.',
  }),
  iic13Wagon,
  pfwWagon,
  fischwagenWagon,
];

function a8(cab: boolean) {
  return goods({
    key: cab ? 'vcab' : 'v',
    pattern: 'A8',
    shape: 'slatted',
    mark: 'V',
    name: 'Verschlagwagen für Kleinvieh' + (cab ? ' mit Bremserhaus' : ''),
    since: 1913,
    axles: 2,
    axleBase: 4,
    length: cab ? 8.55 : 8.25,
    weight: cab ? 12 : 11.2,
    capacity: 15,
    loads: ['Schweine', 'Schafe', 'Geflügel'],
    goods: [freightLoad('Vieh', 15, 10)],
    cab: cab ? 'always' : 'none',
    ...(cab ? {} : { brakeAlternative: 'vcab' }),
    info: 'Verbandsbauart A8 mit Lattenverschlägen auf zwei Böden. Großvieh reiste in gedeckten Wagen mit Luftklappen.',
  });
}
