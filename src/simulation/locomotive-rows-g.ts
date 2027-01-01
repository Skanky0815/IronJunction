import type { LocomotiveRow } from './locomotive-rows';

// prettier-ignore
export const gueterzugRows: LocomotiveRow[] = [
  { key: "g1", short: "G 1", serial: "4101", tender: true, axles: "B n2", since: 1878, afterPeriod: false, length: 13.175, weight: 48.7, power: 220, maxSpeed: 45, tractiveEffort: null, coal: 4.0, water: 8.0, built: 93, use: "leichte Güterzüge und Rangierdienst", info: "Kleine zweiachsige Güterzuglok für leichte Züge. Um 1920 nur noch vereinzelt im Bestand.", assumed: ["Dienstmasse", "Leistung", "Vorräte"], source: "https://de.wikipedia.org/wiki/Preußische_G_1" },
  { key: "g2", short: "G 2", serial: "4102", tender: true, axles: "B1 n2", since: 1888, afterPeriod: false, length: 14.97, weight: 67.2, power: 250, maxSpeed: 65, tractiveEffort: null, coal: 5.0, water: 10.5, built: 45, use: "leichte Güterzüge", info: "Güterzuglok mit hinterer Laufachse, teils auch im Personenzugdienst eingesetzt.", assumed: ["Dienstmasse", "Leistung", "Vorräte"], source: "https://de.wikipedia.org/wiki/Preußische_G_2" },
  { key: "g3", short: "G 3", serial: "4103", tender: true, axles: "C n2", since: 1877, afterPeriod: false, length: 15.176, weight: 66.5, power: 300, maxSpeed: 45, tractiveEffort: null, coal: 4.0, water: 10.5, built: 2068, use: "Güterzüge im Flachland", info: "Dreifach gekuppelte Normal-Güterzuglok und in den 1880er Jahren Standard im Güterverkehr.", assumed: ["Leistung"], source: "https://de.wikipedia.org/wiki/Preußische_G_3" },
  { key: "g41", short: "G 4.1", serial: "4104", tender: true, axles: "C n2", since: 1884, afterPeriod: false, length: 15.508, weight: 73.4, power: 330, maxSpeed: 45, tractiveEffort: null, coal: 5.0, water: 12.0, built: 165, use: "Güterzüge im Flachland", info: "Weiterentwicklung der G 3 mit höherem Kesseldruck von 12 bar.", assumed: ["Dienstmasse", "Leistung", "Vorräte"], source: "https://de.wikipedia.org/wiki/Preußische_G_4.1" },
  { key: "g42", short: "G 4.2", serial: "4105", tender: true, axles: "C n2v", since: 1882, afterPeriod: false, length: 15.362, weight: 71.2, power: 350, maxSpeed: 55, tractiveEffort: null, coal: 5.0, water: 10.5, built: 780, use: "Güterzüge im Flachland", info: "Verbundvariante der G 3 nach von Borries, sparsamer im Kohleverbrauch.", assumed: ["Dienstmasse", "Leistung", "Vorräte"], source: "https://de.wikipedia.org/wiki/Preußische_G_4.2" },
  { key: "g43", short: "G 4.3", serial: "4106", tender: true, axles: "C n2v", since: 1903, afterPeriod: false, length: 15.362, weight: 76.7, power: 400, maxSpeed: 60, tractiveEffort: null, coal: 4.0, water: 10.5, built: 63, use: "Güterzüge im Flachland", info: "Verstärkte C-Verbundlok der Bauart Union, letzte dreiachsige preußische Schlepptender-Güterzuglok.", assumed: ["Dienstmasse", "Leistung"], source: "https://de.wikipedia.org/wiki/Preußische_G_4.3" },
  { key: "g51", short: "G 5.1", serial: "4107", tender: true, axles: "1'C n2", since: 1892, afterPeriod: false, length: 15.99, weight: 81.5, power: 430, maxSpeed: 65, tractiveEffort: null, coal: 5.0, water: 12.0, built: 268, use: "Güter- und Personenzüge", info: "Güterzuglok mit vorderer Adams-Laufachse, für gemischte Dienste geeignet.", assumed: ["Dienstmasse", "Leistung", "Vorräte"], source: "https://de.wikipedia.org/wiki/Preußische_G_5.1" },
  { key: "g52", short: "G 5.2", serial: "4108", tender: true, axles: "1'C n2v", since: 1896, afterPeriod: false, length: 16.168, weight: 84.1, power: 450, maxSpeed: 65, tractiveEffort: null, coal: 5.0, water: 12.0, built: 499, use: "Güter- und Personenzüge", info: "Verbundvariante der G 5.1.", assumed: ["Dienstmasse", "Leistung", "Vorräte"], source: "https://de.wikipedia.org/wiki/Preußische_G_5.2" },
  { key: "g53", short: "G 5.3", serial: "4109", tender: true, axles: "1'C n2", since: 1903, afterPeriod: false, length: 16.168, weight: 87.1, power: 470, maxSpeed: 65, tractiveEffort: null, coal: 5.0, water: 12.0, built: 206, use: "Güter- und Personenzüge", info: "Zwillingsvariante der G 5.4 mit Krauss-Lenkgestell.", assumed: ["Dienstmasse", "Leistung", "Vorräte"], source: "https://de.wikipedia.org/wiki/Preußische_G_5.3" },
  { key: "g54", short: "G 5.4", serial: "4110", tender: true, axles: "1'C n2v", since: 1901, afterPeriod: false, length: 16.168, weight: 88.1, power: 574, maxSpeed: 65, tractiveEffort: null, coal: 5.0, water: 12.0, built: 769, use: "Güter- und Personenzüge", info: "Verbundlok mit Heusinger-Steuerung und Krauss-Lenkgestell, meistgebaute Bauart der G 5.", assumed: ["Dienstmasse", "Vorräte"], source: "https://de.wikipedia.org/wiki/Preußische_G_5.4" },
  { key: "g55", short: "G 5.5", serial: "4111", tender: true, axles: "1'C n2v", since: 1909, afterPeriod: false, length: 16.168, weight: 88.1, power: 574, maxSpeed: 65, tractiveEffort: null, coal: 5.0, water: 12.0, built: 20, use: "Güter- und Personenzüge", info: "Wie die G 5.4, aber mit Adams-Achse statt Krauss-Lenkgestell. Nur kurz und in kleiner Zahl gebaut.", assumed: ["Dienstmasse", "Leistung", "Vorräte"], source: "https://de.wikipedia.org/wiki/Preußische_G_5.5" },
  { key: "g71", short: "G 7.1", serial: "4419", tender: true, axles: "D n2", since: 1893, afterPeriod: false, length: 16.613, weight: 85.6, power: 485, maxSpeed: 45, tractiveEffort: null, coal: 5.0, water: 12.0, built: 1205, use: "schwere Güterzüge", info: "Erste vierfach gekuppelte Normal-Güterzuglok Preußens. Langsam, aber zugkräftig.", assumed: ["Dienstmasse", "Vorräte"], source: "https://de.wikipedia.org/wiki/Preußische_G_7.1" },
  { key: "g72", short: "G 7.2", serial: "4112", tender: true, axles: "D n2v", since: 1895, afterPeriod: false, length: 16.62, weight: 87.5, power: 515, maxSpeed: 45, tractiveEffort: null, coal: 5.0, water: 12.0, built: 1642, use: "schwere Güterzüge", info: "Verbundvariante der G 7.1 und mit über 1600 Exemplaren die verbreitetste Nassdampf-Güterzuglok Preußens.", assumed: ["Dienstmasse", "Leistung", "Vorräte"], source: "https://de.wikipedia.org/wiki/Preußische_G_7.2" },
  { key: "g73", short: "G 7.3", serial: "4113", tender: true, axles: "1'D n2v", since: 1893, afterPeriod: false, length: 16.318, weight: 89.2, power: 520, maxSpeed: 45, tractiveEffort: null, coal: 5.0, water: 12.0, built: 85, use: "schwere Güterzüge", info: "G 7.2 mit vorderer Laufachse. Wenige Exemplare 1893/94, ein Nachbau 1917 für die Heeresbahnen.", assumed: ["Dienstmasse", "Leistung", "Vorräte"], source: "https://de.wikipedia.org/wiki/Preußische_G_7.3" },
  { key: "g80", short: "G 8", serial: "4114", tender: true, axles: "D h2", since: 1902, afterPeriod: false, length: 16.938, weight: 91.5, power: 809, maxSpeed: 55, tractiveEffort: null, coal: 5.0, water: 12.0, built: 1054, use: "schwere Güterzüge", info: "Erste preußische Heißdampf-Güterzuglok mit vier Kuppelachsen, Kessel nach dem Vorbild der S 4.", assumed: ["Dienstmasse", "Vorräte"], source: "https://de.wikipedia.org/wiki/Preußische_G_8" },
  { key: "g8", short: "G 8.1", serial: "5159", tender: true, axles: "D h2", since: 1913, afterPeriod: false, length: 18.29, weight: 115.4, power: 927, maxSpeed: 55, tractiveEffort: 194, coal: 7.0, water: 16.5, built: 4958, use: "schwere Güterzüge", info: "Verstärkte G 8 mit 14 bar Kesseldruck und meistgebaute preußische Lok. Wegen hoher Achslast nur auf Hauptbahnen.", assumed: [], source: "https://de.wikipedia.org/wiki/Preußische_G_8.1" },
  { key: "g82", short: "G 8.2", serial: "5354", tender: true, axles: "1'D h2", since: 1919, afterPeriod: false, length: 16.995, weight: 129.0, power: 1022, maxSpeed: 65, tractiveEffort: null, coal: 7.0, water: 16.5, built: 846, use: "schwere Güterzüge", info: "Zweizylindervariante der aus der G 12 entwickelten G 8.3 für schwere Güterzüge.", assumed: ["Dienstmasse"], source: "https://de.wikipedia.org/wiki/Preußische_G_8.2" },
  { key: "g83", short: "G 8.3", serial: "5901", tender: true, axles: "1'D h3", since: 1919, afterPeriod: false, length: 16.975, weight: 131.5, power: 912, maxSpeed: 65, tractiveEffort: null, coal: 6.0, water: 20.0, built: 85, use: "schwere Güterzüge", info: "Aus der G 12 entwickelte Dreizylinderlok, Vorläuferin der G 8.2.", assumed: ["Dienstmasse", "Vorräte"], source: "https://de.wikipedia.org/wiki/Preußische_G_8.3" },
  { key: "g9", short: "G 9", serial: "4117", tender: true, axles: "D n2", since: 1908, afterPeriod: false, length: 16.758, weight: 92.0, power: 680, maxSpeed: 45, tractiveEffort: null, coal: 5.0, water: 12.0, built: 200, use: "schwere Güterzüge", info: "Verstärkte Nassdampf-D-Kuppler, parallel zur Heißdampf-G 8 gebaut, weil Heißdampf noch umstritten war.", assumed: ["Dienstmasse", "Vorräte"], source: "https://de.wikipedia.org/wiki/Preußische_G_9" },
  { key: "g10", short: "G 10", serial: "5401", tender: true, axles: "E h2", since: 1910, afterPeriod: false, length: 18.912, weight: 122.1, power: 809, maxSpeed: 60, tractiveEffort: 177, coal: 7.0, water: 16.5, built: 2615, use: "schwere Güterzüge auf Nebenbahnen und im Gebirge", info: "Fünffach gekuppelte Heißdampf-Güterzuglok mit niedriger Achslast, Kessel der P 8.", assumed: [], source: "https://de.wikipedia.org/wiki/Preußische_G_10" },
  { key: "g121", short: "G 12.1", serial: "5551", tender: true, axles: "1'E h3", since: 1915, afterPeriod: false, length: 20.34, weight: 150.3, power: 1203, maxSpeed: 60, tractiveEffort: null, coal: 7.0, water: 21.5, built: 21, use: "schwere Güterzüge im Gebirge", info: "Erste preußische 1'E-Drillingslok, Vorläufer der G 12. Wegen zu hoher Achslast nur in kleiner Zahl beschafft.", assumed: ["Dienstmasse"], source: "https://de.wikipedia.org/wiki/Preußische_G_12.1" },
  { key: "g12", short: "G 12", serial: "5593", tender: true, axles: "1'E h3", since: 1917, afterPeriod: false, length: 18.495, weight: 141.3, power: 1133, maxSpeed: 65, tractiveEffort: 253, coal: 6.0, water: 20.0, built: 1168, use: "schwere Güterzüge im Gebirge", info: "Fünffach gekuppelte Drillingslok mit Barrenrahmen, als Kriegslok in großer Zahl gebaut. Stärkste preußische Güterzuglok.", assumed: ["Vorräte"], source: "https://de.wikipedia.org/wiki/Preußische_G_12" },
];

export const mecklenburgG3: LocomotiveRow = {
  ...gueterzugRows.find((r) => r.key === 'g3')!,
  key: 'g3-mecklenburg',
  serial: '350',
  since: 1892,
  built: 8,
  assumed: ['Dienstmasse', 'Leistung', 'Kohlevorrat'],
  info: 'Sechs Neubauten und zwei übernommene Maschinen der Gattung IX erhielten die Nummern 350 bis 357.',
  source: 'https://en.wikipedia.org/wiki/Mecklenburg_G_3',
};

export const mecklenburgG81: LocomotiveRow = {
  ...gueterzugRows.find((r) => r.key === 'g8')!,
  key: 'g81-mecklenburg',
  serial: '481',
  since: 1918,
  built: 10,
  assumed: ['Dienstmasse', 'Leistung', 'Zugkraft', 'Tenderbauart'],
  info: 'Mecklenburg erhielt 1918 und 1919 zehn G 8.1 für schwere Güterzüge. Sie trugen die Nummern 481 bis 490.',
  source:
    'https://de.wikipedia.org/wiki/Liste_der_mecklenburgischen_Lokomotiven',
};

export const alsaceGoods: LocomotiveRow[] = [
  {
    ...gueterzugRows.find((r) => r.key === 'g3')!,
    key: 'g3-elsass',
    serial: '1212',
    since: 1882,
    built: 37,
    assumed: ['Dienstmasse', 'Leistung', 'Länge über Puffer', 'Kohlevorrat'],
    info: 'Die 37 Maschinen der Serien C 21 bis C 24 erhielten die Nummern 1212 bis 1248. Der zweiachsige Tender fasst 10,5 m³ Wasser.',
    source: 'https://de.wikipedia.org/wiki/Elsa%C3%9F-Lothringische_G_3',
  },
  {
    ...gueterzugRows.find((r) => r.key === 'g8')!,
    key: 'g81-elsass',
    serial: '5151',
    built: 137,
    assumed: ['Dienstmasse', 'Leistung', 'Zugkraft', 'Kohlevorrat'],
    info: 'Die Lieferungen der 137 Maschinen mit den Nummern 5151 bis 5287 begannen 1913 unter der E.L. und endeten 1919 unter der A.L.',
    source: 'https://fr.wikipedia.org/wiki/G8.1_AL_et_ex-Prusse',
  },
  {
    ...gueterzugRows.find((r) => r.key === 'g10')!,
    key: 'g10-elsass',
    built: 35,
    assumed: ['Dienstmasse', 'Leistung', 'Länge über Puffer', 'Tenderbauart'],
    info: 'Von 1910 bis 1913 erhielt die E.L. 35 Maschinen mit den späteren Nummern 5401 bis 5435.',
    source: 'https://fr.wikipedia.org/wiki/G10_AL_et_ex-Prusse',
  },
  {
    ...gueterzugRows.find((r) => r.key === 'g121')!,
    key: 'g121-elsass',
    built: 12,
    assumed: ['Dienstmasse', 'Leistung', 'Vorräte'],
    info: 'Zwölf Henschel-Maschinen mit vierachsigem Tender für die E.L.',
  },
  {
    ...gueterzugRows.find((r) => r.key === 'g12')!,
    key: 'g12-elsass',
    serial: '5563',
    built: 118,
    assumed: ['Dienstmasse', 'Länge über Puffer', 'Leistung', 'Vorräte'],
    info: 'Die E.L. bestellte 118 Maschinen. Die Auslieferung dauerte bis 1919.',
    source: 'https://fr.wikipedia.org/wiki/G12_AL_et_ex-Prusse',
  },
];

export const saxon1917: LocomotiveRow = {
  ...gueterzugRows.find((r) => r.key === 'g121')!,
  key: 'g121-sachsen',
  short: 'XIII H (1917)',
  serial: '1165',
  length: 20.703,
  weight: 152.6,
  water: 21,
  since: 1917,
  built: 20,
  assumed: ['Dienstmasse', 'Leistung', 'Kohlevorrat'],
};
