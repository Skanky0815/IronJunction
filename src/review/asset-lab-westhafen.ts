import type { MaterialPalette } from '../rendering/coal-materials';
import type { Container } from '../rendering/scene';
import {
  createWesthafenModel,
  type WesthafenModel,
} from '../rendering/westhafen-drawing';
import type { Definition } from './asset-lab-catalogue';

const LABELS = {
  steelTruss: 'Stahlfachwerkbrücke · Westrampe',
  steelArch: 'Stahlbogenbrücke · Ostrampen',
  washHouse: 'Diensthaus der Wagenreinigung',
  washing: 'Wagenreinigung · Arbeitswege mit Wasserstellen',
  stationDiamondStudy: 'Gleiskreuzung · P2/P3 (1:9)',
  scissorsStudy: 'Gleiskreuzung · Hosenträger',
  conveyor: 'Kohleförderband zum Speicher',
  coalLoading: 'Kohleverladung',
  concourse: 'Querbahnsteig mit Eingangsstufen',
  throughHall: 'Halle der Durchgangsgleise',
  hall: 'Offene Kopfbahnsteige · Ausstattung',
  stairs: 'Stegabgänge zu Ia und Ib',
  reception: 'Empfangsgebäude mit Querbau',
  square: 'Bahnhofsvorplatz',
  post: 'Bahnpost mit Sortierhalle',
  parcelDock: 'Paketrampe',
  market: 'Wochenmarkt mit Obstständen',
  kiosk: 'Zeitungskiosk',
  fountain: 'Brunnen am Vorplatz',
  access: 'Ladehofzufahrt mit Schranken und Bohlenübergang',
  row: 'Speicherzeile · 364 m',
  gallery: 'Durchgehendes Ladedach · 340 m',
  warehouse: 'Kaispeicher',
  loft: 'Dreigeschossiger Speicher',
  casks: 'Holzfässer',
  dray: 'Beladener Rollwagen',
  boards: 'Schnittholz',
  fish: 'Fischkörbe mit Trägern',
  handlers: 'Stückgutkolonne',
  shelter: 'Ladedach auf Steinrampe',
  cargo: 'Gestapelte Frachtkisten',
  wharfLamp: 'Kailaterne',
  mill: 'Getreidespeicher mit Förderbrücke',
  landing: 'Anlegestelle mit Pollern',
  grain: 'Getreidekahn',
  grainLines: 'Festmacher · Getreidekahn',
  barge: 'Lastkahn',
  steamer: 'Küstendampfer mit Ladebäumen',
  tug: 'Dampfschlepper',
  craneWest: 'Portalkran mit Stückgut · West',
  craneEast: 'Portalkran mit Stückgut · Ost',
  sling: 'Kisten im Krangeschirr',
  fenders: 'Kaipfähle mit Steigleiter',
  bargeLines: 'Festmacher · Lastkahn',
  shipLines: 'Festmacher · Küstendampfer',
  ripples: 'Hafenwasser · Wellen',
  portal: 'Gemauerter Straßendurchlass',
  street: 'Kopfsteinpflasterstraße am Durchlass',
} satisfies Record<WesthafenModel, string>;

export function westhafenCatalogue(): Record<string, Definition> {
  return Object.fromEntries(
    Object.entries(LABELS).map(([variant, label]) => [
      `westhafen:${variant}`,
      {
        label: `Westhafen · ${label}`,
        prefix: 'WH',
        category: 'scenery',
        object: { type: 'westhafen', variant },
      },
    ]),
  );
}

export function drawWesthafenObject(
  car: Container,
  variant: string,
  angle: number,
  materials: MaterialPalette,
) {
  car.addChild(
    createWesthafenModel(variant as WesthafenModel, materials, angle, true),
  );
}
