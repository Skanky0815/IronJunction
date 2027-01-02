import { gpuScope } from '../rendering/gpu/gpu-routing';
import { ModelLayer } from '../rendering/model-layer';
import { paintAssemblyParts } from '../rendering/modular/drawing';
import { workExample } from '../rendering/work-life';
import { street, access } from '../levels/westhafen/roads';
import { portal } from '../levels/westhafen/terrain';
import {
  eastBridge,
  arch,
  truss,
  hall,
  terminal,
} from '../levels/westhafen/structures';
import { forecourt } from '../levels/westhafen/square';
import type { StructureSpec } from '../levels/objects';
import { objectKeys } from '../levels/objects';
import type { MaterialPalette } from '../rendering/coal-materials';
import type { Container } from '../rendering/scene';
import {
  createStructureModel,
  type StructureModel,
} from '../rendering/structure-models';
import type { Definition } from './asset-lab-catalogue';

export function structureExample(variant: StructureModel): StructureSpec {
  switch (variant) {
    case 'access':
      return { variant, design: access };
    case 'portal':
      return { variant, design: portal };
    case 'street':
      return { variant, design: street };
    case 'hall':
      return { variant, design: terminal };
    case 'footbridge':
      return { variant, design: eastBridge };
    case 'throughHall':
    case 'stairs':
      return { variant, design: hall };
    case 'steelArch':
      return { variant, design: arch };
    case 'steelTruss':
      return { variant, design: truss };
    case 'square':
      return { variant, design: forecourt };
    default:
      return { variant };
  }
}
const LABELS = {
  steelTruss: 'Stahlfachwerkbrücke',
  steelArch: 'Stahlbogenbrücke',
  washHouse: 'Diensthaus der Wagenreinigung',
  depotOffice: 'Lokleitung · Diensthaus im Bw',
  depotAnnex: 'Lokleitung · Nebengebäude im Bw',
  washing: 'Wagenreinigung · Arbeitswege mit Wasserstellen',
  stationDiamondStudy: 'Einfache Gleiskreuzung · 1:9',
  scissorsStudy: 'Gleiskreuzung · Hosenträger',
  conveyor: 'Kohleförderband zum Speicher',
  coalLoading: 'Kohleverladung',
  coalFrame: 'Kohleverladung · leere Bansen',
  concourse: 'Querbahnsteig mit Eingangsstufen',
  throughHall: 'Halle der Durchgangsgleise',
  hall: 'Offene Kopfbahnsteige · Ausstattung',
  footbridge: 'Bahnsteigsteg mit drei Treppen',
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
  crateBarge: 'Lastkahn · Stückgut',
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
} satisfies Record<StructureModel, string>;

const scenes = [
  ['shedCart', 'SK', 'Güterschuppen · Sackkarre und Kistenstapel'],
  ['rampCart', 'RG', 'Güterrampe · Kisten zur Verladung'],
  ['shed', 'GE', 'Güterabfertigung · Kistenträger und Frachtzettel'],
  ['mail', 'PO', 'Güterschuppen · Postbeutel'],
  ['bricks', 'ZI', 'Freiladerampe · Ziegel stapeln'],
  ['street', 'LS', 'Ladestraße · Kohlen schaufeln'],
  ['mill', 'SA', 'Sägewerk · Gatter mit Bedienung'],
  ['boards', 'SA', 'Sägewerk · Brettträger'],
  ['gravel', 'ST', 'Schotterwerk · Arbeit an der Siebhalle'],
  ['fish', 'FI', 'Fischschuppen · Sortiertische mit Träger'],
  ['timber', 'HO', 'Holzlager F1 · Brettträger'],
  ['potatoRun', 'FK', 'F2 · Sackkarre mit Kartoffeln'],
  ['platformMail', 'BP', 'Bahnsteig · Postübergabe'],
  ['platformBags', 'GK', 'Bahnsteig · Gepäckträger'],
  ['platformGuest', 'FG', 'Bahnsteig · Reisender mit Koffer'],
  ['crosscut', 'ZS', 'Holzplatz · Zweimannsäge'],
  ['skids', 'HR', 'Holzplatz · Stämme rücken'],
  ['coalDealer', 'KH', 'Kohlehandel · Schubkarre'],
  ['logDispatch', 'RH', 'Rundholz · Bereitstellung'],
  ['grainRun', 'GS', 'Landrampe · Getreidesäcke'],
  ['farmSort', 'LS', 'Landrampe · Kartoffeln sortieren'],
  ['food', 'LE', 'Lebensmittelschuppen F2 · Kartoffelsortierung'],
  ['coalYard', 'KO', 'Kohleverladung K2/K3 · Schubkarre am Bansen'],
  ['carriage', 'PF', 'Ortsleben · Pferdefuhrwerk'],
  ['yardBags', 'HK', 'Ladehof G4 · Kartoffelsäcke'],
  ['yard', 'LH', 'Ladehof G4 · Stückgut mit Sackkarre'],
  ['quay', 'KA', 'Frachtkai L1 · Kisten und Ladungskontrolle'],
];
function workCatalogue(): Record<string, Definition> {
  return Object.fromEntries(
    scenes.map(([variant, prefix, label]) => [
      'work:' + variant,
      {
        label,
        prefix,
        category: 'scenery',
        object: { type: 'workplace', variant },
      },
    ]),
  );
}

export function structureCatalogue(): Record<string, Definition> {
  return {
    ...workCatalogue(),
    ...Object.fromEntries(
      Object.entries(LABELS).map(([variant, label]) => [
        objectKeys.structure(variant),
        {
          label,
          prefix: 'BA',
          category: 'scenery',
          object: { type: 'structure', variant },
        },
      ]),
    ),
  };
}

export function drawStructureObject(
  car: Container,
  variant: string,
  angle: number,
  materials: MaterialPalette,
) {
  const spec = structureExample(variant as StructureModel);
  car.label = 'scenery:structure:' + variant;
  car.addChild(
    gpuScope(() => createStructureModel(spec, materials, angle, true)),
  );
}

export function drawWorkExample(
  car: Container,
  variant: string,
  angle: number,
  materials: MaterialPalette,
) {
  const model = new ModelLayer();
  paintAssemblyParts(
    model,
    workExample(variant, angle),
    true,
    materials,
    true,
    false,
  );
  car.addChild(model);
}
