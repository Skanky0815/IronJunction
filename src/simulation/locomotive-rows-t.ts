import { cabEngine } from '../shared/cab-profile';
import { T3_GEOMETRY } from '../shared/t3-geometry';
import type { LocomotiveRow } from './locomotive-rows';

// prettier-ignore
export const tenderRows: LocomotiveRow[] = [
  { key: "t0", short: "T 0", serial: "6001", tender: false, axles: "1A n2vt", since: 1883, afterPeriod: false, length: 6.4, weight: 20.2, power: 60, maxSpeed: 60, tractiveEffort: null, coal: 0.5, water: 1.5, built: 10, use: "Omnibuszüge auf Nebenbahnen", info: "Kleine Verbund-Tenderlok mit nur einer Treibachse für leichte Lokalzüge. Bauart von August von Borries.", assumed: ["Leistung", "Vorräte"], source: "https://de.wikipedia.org/wiki/Preußische_T_0" },
  { key: "t1", short: "T 1", serial: "810", tender: false, axles: "B n2t", since: 1882, afterPeriod: false, length: 7.18, weight: 22.2, power: 100, maxSpeed: 30, tractiveEffort: null, coal: 0.8, water: 2.5, built: 76, use: "Rangierdienst und leichte Nebenbahnzüge", info: "Kleine zweiachsige Tenderlok nach Musterblatt M III-4d.", assumed: ["Leistung", "Vorräte"], source: "https://de.wikipedia.org/wiki/Preußische_T_1" },
  { key: "t2", short: "T 2", serial: "1504", tender: false, axles: "B n2t", since: 1884, afterPeriod: false, length: 8.089, weight: 27.5, power: 150, maxSpeed: 40, tractiveEffort: null, coal: 1.0, water: 3.0, built: 67, use: "Rangierdienst", info: "Zweiachsige Tenderlok der Normalbauart, vorwiegend im Rangierdienst eingesetzt.", assumed: ["Leistung", "Vorräte"], source: "https://de.wikipedia.org/wiki/Preußische_T_2" },
  { ...cabEngine("t3"), serial: "6101", tender: false, axles: "C n2t", since: 1882, afterPeriod: false, length: T3_GEOMETRY.length, weight: 31.9, power: 213, tractiveEffort: null, coal: 1.9, water: 5.0, built: 1302, use: "Rangierdienst und Nebenbahnen", info: "Dreiachsige Normal-Tenderlok für Rangier- und Nebenbahndienst, in sehr großer Zahl gebaut. Werte der verstärkten Bauart ab 1903.", assumed: ["Länge über Puffer"], source: "https://de.wikipedia.org/wiki/Preußische_T_3" },
  { key: "t41", short: "T 4.1", serial: "6411", tender: false, axles: "1B n2t", since: 1890, afterPeriod: false, length: 9.84, weight: 43.2, power: 260, maxSpeed: 75, tractiveEffort: null, coal: 1.5, water: 5.0, built: 177, use: "Vorortzüge und Nebenbahnen", info: "Personenzug-Tenderlok mit vorderer Laufachse, unter anderem auf der Berliner Stadtbahn.", assumed: ["Leistung", "Vorräte"], source: "https://de.wikipedia.org/wiki/Preußische_T_4" },
  { key: "t42", short: "T 4.2", serial: "6501", tender: false, axles: "B1 n2t", since: 1889, afterPeriod: false, length: 9.53, weight: 39.8, power: 240, maxSpeed: 75, tractiveEffort: null, coal: 1.3, water: 4.5, built: 63, use: "Vorortzüge und Nebenbahnen", info: "Tenderlok mit hinterer Laufachse, auch als T 4 Elberfelder Bauart bezeichnet.", assumed: ["Leistung", "Vorräte"], source: "https://de.wikipedia.org/wiki/Preußische_T_4" },
  { key: "t43", short: "T 4.3", serial: "6401", tender: false, axles: "1'B n2t", since: 1898, afterPeriod: false, length: 9.76, weight: 40.5, power: 240, maxSpeed: 75, tractiveEffort: null, coal: 1.3, water: 4.5, built: 3, use: "Vorortzüge und Nebenbahnen", info: "Schichau-Tenderlok mit Krauss-Helmholtz-Lenkgestell für die Werrabahn.", assumed: ["Leistung", "Vorräte"], source: "https://de.wikipedia.org/wiki/Preußische_T_4" },
  { key: "t51", short: "T 5.1", serial: "6206", tender: false, axles: "1'B1' n2t", since: 1895, afterPeriod: false, length: 11.685, weight: 53.2, power: 370, maxSpeed: 75, tractiveEffort: null, coal: 2.0, water: 6.0, built: 309, use: "Stadt- und Vorortzüge", info: "Für die Berliner Stadtbahn gebaute Tenderlok mit symmetrischer Achsfolge, später im Nebenbahndienst.", assumed: ["Leistung", "Vorräte"], source: "https://de.wikipedia.org/wiki/Preußische_T_5" },
  { key: "t52", short: "T 5.2", serial: "6207", tender: false, axles: "2'B n2t", since: 1899, afterPeriod: false, length: 10.856, weight: 56.4, power: 380, maxSpeed: 75, tractiveEffort: null, coal: 2.0, water: 6.5, built: 36, use: "Stadt- und Vorortzüge", info: "Wannsee-Typ für den Verkehr Berlin–Potsdam; rückwärts weniger gut geeignet und daher meist auf der Ringbahn.", assumed: ["Leistung", "Vorräte"], source: "https://de.wikipedia.org/wiki/Preußische_T_5" },
  { key: "t6", short: "T 6", serial: "2201", tender: false, axles: "1'C1' n3t", since: 1902, afterPeriod: false, length: 13.4, weight: 79.0, power: 520, maxSpeed: 75, tractiveEffort: null, coal: 2.5, water: 6.7, built: 12, use: "Stadt- und Vorortzüge", info: "Dreizylinder-Versuchslok Bauart Wittfeld für die Berliner Stadtbahn, 1908 auf zwei Zylinder umgebaut.", assumed: ["Leistung"], source: "https://de.wikipedia.org/wiki/Preußische_T_6" },
  { key: "t7", short: "T 7", serial: "6209", tender: false, axles: "C n2t", since: 1881, afterPeriod: false, length: 9.56, weight: 42.0, power: 250, maxSpeed: 45, tractiveEffort: null, coal: 1.5, water: 5.0, built: 374, use: "Rangierdienst und Nebenbahnen", info: "Schwerere dreiachsige Tenderlok für Rangier- und Übergabedienst.", assumed: ["Leistung"], source: "https://de.wikipedia.org/wiki/Preußische_T_7" },
  { key: "t8", short: "T 8", serial: "6210", tender: false, axles: "C h2t", since: 1906, afterPeriod: false, length: 9.46, weight: 45.6, power: 330, maxSpeed: 60, tractiveEffort: null, coal: 1.4, water: 5.0, built: 100, use: "Nebenbahnen", info: "Heißdampf-Tenderlok für Nebenbahnen; wegen geringer Vorräte nicht sehr erfolgreich.", assumed: ["Leistung"], source: "https://de.wikipedia.org/wiki/Preußische_T_8" },
  { key: "t91", short: "T 9.1", serial: "7270", tender: false, axles: "C1' n2t", since: 1892, afterPeriod: false, length: 11.32, weight: 54.5, power: 331, maxSpeed: 60, tractiveEffort: null, coal: 1.5, water: 5.8, built: 426, use: "Personen- und Güterzüge auf Nebenbahnen", info: "Tenderlok mit hinterer Laufachse für Nebenbahnen und Vorortverkehr.", assumed: [], source: "https://de.wikipedia.org/wiki/Preußische_T_9" },
  { key: "t92", short: "T 9.2", serial: "1832", tender: false, axles: "1'C n2t", since: 1892, afterPeriod: false, length: 10.65, weight: 52.6, power: 338, maxSpeed: 60, tractiveEffort: null, coal: 1.5, water: 5.8, built: 235, use: "Personen- und Güterzüge auf Nebenbahnen", info: "Wie die T 9.1, aber mit vorderer Laufachse und besserem Lauf.", assumed: ["Vorräte"], source: "https://de.wikipedia.org/wiki/Preußische_T_9" },
  { key: "t93", short: "T 9.3", serial: "7081", tender: false, axles: "1'C n2t", since: 1900, afterPeriod: false, length: 10.7, weight: 56.9, power: 323, maxSpeed: 65, tractiveEffort: null, coal: 2.8, water: 7.0, built: 2060, use: "Personen- und Güterzüge auf Nebenbahnen", info: "Meistgebaute T 9 mit Krauss-Helmholtz-Lenkgestell, Standardlok vieler Nebenbahnen.", assumed: [], source: "https://de.wikipedia.org/wiki/Preußische_T_9" },
  { key: "t10", short: "T 10", serial: "6213", tender: false, axles: "2'C h2t", since: 1909, afterPeriod: false, length: 11.8, weight: 76.1, power: 721, maxSpeed: 100, tractiveEffort: null, coal: 3.0, water: 7.5, built: 12, use: "Personenzüge auf Nebenstrecken mit Wendebetrieb", info: "Schnellfahrende Heißdampf-Tenderlok für den Raum Mainz, wegen knapper Vorräte nur in kleiner Zahl gebaut.", assumed: [], source: "https://de.wikipedia.org/wiki/Preußische_T_10" },
  { ...cabEngine("t11"), serial: "7510", tender: false, axles: "1'C n2t", since: 1903, afterPeriod: false, length: 11.19, weight: 62.3, power: 382, tractiveEffort: null, coal: 2.5, water: 7.4, built: 470, use: "Stadt- und Vorortzüge", info: "Nassdampf-Tenderlok für die Berliner Stadt- und Ringbahn und den Vorortverkehr.", assumed: [], source: "https://de.wikipedia.org/wiki/Preußische_T_11" },
  { key: "t12", short: "T 12", serial: "8703", tender: false, axles: "1'C h2t", since: 1902, afterPeriod: false, length: 11.8, weight: 65.9, power: 640, maxSpeed: 80, tractiveEffort: null, coal: 2.5, water: 7.0, built: 974, use: "Stadt- und Vorortzüge", info: "Heißdampf-Variante der T 11 und lange die Standardlok der Berliner Stadtbahn.", assumed: [], source: "https://de.wikipedia.org/wiki/Preußische_T_12" },
  { key: "t13", short: "T 13", serial: "7901", tender: false, axles: "D n2t", since: 1910, afterPeriod: false, length: 11.1, weight: 59.9, power: 370, maxSpeed: 45, tractiveEffort: null, coal: 2.0, water: 6.0, built: 585, use: "Rangier- und Güterzüge auf Nebenbahnen", info: "Vierfach gekuppelte Nassdampf-Tenderlok der Bauart Union für Rangierdienst und schwere Nebenbahnen.", assumed: ["Vorräte"], source: "https://de.wikipedia.org/wiki/Preußische_T_13_(Bauart_Union)" },
  { key: "t14", short: "T 14", serial: "8504", tender: false, axles: "1'D1' h2t", since: 1914, afterPeriod: false, length: 13.8, weight: 97.6, power: 734, maxSpeed: 65, tractiveEffort: null, coal: 4.0, water: 11.0, built: 547, use: "Güterzüge im Vorortbereich", info: "Schwere Heißdampf-Tenderlok für den Güterverkehr in Ballungsräumen.", assumed: [], source: "https://de.wikipedia.org/wiki/Preußische_T_14" },
  { key: "t141", short: "T 14.1", serial: "8930", tender: false, axles: "1'D1' h2t", since: 1918, afterPeriod: false, length: 14.5, weight: 104.0, power: 736, maxSpeed: 70, tractiveEffort: 166, coal: 4.5, water: 14.0, built: 729, use: "Güter- und Personenzüge im Vorortbereich", info: "Verlängerte T 14 mit größeren Vorräten, ab 1918 gebaut.", assumed: [], source: "https://de.wikipedia.org/wiki/Preußische_T_14.1" },
  { key: "t15", short: "T 15", serial: "8004", tender: false, axles: "CB' n2t", since: 1896, afterPeriod: false, length: 11.91, weight: 71.5, power: 440, maxSpeed: 40, tractiveEffort: 80, coal: 2.5, water: 7.0, built: 92, use: "Güterzüge auf Steilstrecken", info: "Gelenklok der Bauart Hagans für kurvenreiche Steilstrecken.", assumed: ["Leistung", "Vorräte"], source: "https://de.wikipedia.org/wiki/Preußische_T_15" },
  { key: "t16", short: "T 16", serial: "8115", tender: false, axles: "E h2t", since: 1905, afterPeriod: false, length: 12.5, weight: 76.2, power: 787, maxSpeed: 40, tractiveEffort: 172, coal: 2.5, water: 7.0, built: 343, use: "Rangier- und Steilstreckendienst", info: "Fünffach gekuppelte Heißdampf-Tenderlok mit Gölsdorf-Achsen für Steilstrecken und schweren Verschub.", assumed: [], source: "https://de.wikipedia.org/wiki/Preußische_T_16" },
  { ...cabEngine("t161"), serial: "6220", tender: false, axles: "E h2t", since: 1913, afterPeriod: false, length: 12.66, weight: 84.9, power: 787, tractiveEffort: 172, coal: 3.0, water: 8.0, built: 1236, use: "Rangier- und Steilstreckendienst", info: "Verstärkte T 16 mit größeren Vorräten, in großer Zahl gebaut.", assumed: [], source: "https://de.wikipedia.org/wiki/Preußische_T_16.1" },
  { key: "t18", short: "T 18", serial: "6221", tender: false, axles: "2'C2' h2t", since: 1912, afterPeriod: false, length: 14.8, weight: 105.0, power: 838, maxSpeed: 100, tractiveEffort: 145, coal: 4.5, water: 12.0, built: 460, use: "Personen- und Eilzüge im Wendebetrieb", info: "Symmetrische Personenzug-Tenderlok mit Leistung ähnlich der P 8, fährt vorwärts und rückwärts gleich gut.", assumed: [], source: "https://de.wikipedia.org/wiki/Preußische_T_18" },
  { key: "t20", short: "T 20", serial: "77 002", tender: false, axles: "1'E1' h2t", since: 1922, afterPeriod: true, length: 15.1, weight: 122.1, power: 1191, maxSpeed: 65, tractiveEffort: 254, coal: 4.0, water: 12.0, built: 45, use: "Güter- und Personenzüge auf Steilstrecken", info: "Schwerste preußische Tenderlok für Steilstrecken wie die Rübelandbahn, erst ab 1922 gebaut.", assumed: [], source: "https://de.wikipedia.org/wiki/DR-Baureihe_95" },
];

const hotUnion: LocomotiveRow = {
  ...tenderRows.find((r) => r.key === 't13')!,
  key: 't131',
  short: 'T 13.1',
  serial: '286',
  axles: 'D h2t',
  weight: 65.4,
  power: 440,
  coal: 2.5,
  water: 7,
  since: 1921,
  afterPeriod: true,
  built: 4,
  assumed: [],
  info: 'Heißdampflok mit Lentz-Ventilsteuerung für schweren Rangierdienst und Güterzüge.',
  source: 'https://de.wikipedia.org/wiki/Preußische_T_13.1',
};

export const unionRows: [LocomotiveRow, 'oldenburg' | 'elsass' | 'preussen'][] =
  [
    [
      {
        ...tenderRows.find((r) => r.key === 't18')!,
        key: 't18-elsass',
        serial: '8419',
        since: 1915,
        built: 27,
        assumed: ['Dienstmasse', 'Leistung', 'Anfahrzugkraft', 'Vorräte'],
        info: 'Die E.L. beschaffte 27 T 18 mit den Nummern 8401 bis 8427. Vulcan lieferte die 8419 im Jahr 1917.',
        source:
          'https://www.dampflokomotivarchiv.de/index.php?action=portrait&id=115955&lang=1&nav=1416142',
      },
      'elsass',
    ],
    [
      {
        ...tenderRows.find((r) => r.key === 't93')!,
        key: 't9el',
        serial: '7051',
        since: 1901,
        built: 132,
        weight: 60.39,
        power: 449,
        coal: 2,
        assumed: ['Leistung', 'Wasservorrat'],
        info: 'Die E.L. beschaffte diese Nassdampfloks ab 1901 als D 31. Ab 1912 trugen sie die Nummern 7051 bis 7182.',
        source: 'https://fr.wikipedia.org/wiki/T9.3_AL_et_ex-Prusse',
      },
      'elsass',
    ],
    [
      {
        ...tenderRows.find((r) => r.key === 't12')!,
        key: 't12el',
        serial: '7716',
        since: 1910,
        built: 25,
        assumed: ['Dienstmasse', 'Leistung', 'Vorräte'],
        info: 'Graffenstaden lieferte die Heißdampfloks 1910 und 1914 für den Vorortverkehr. Die 7716 stammt aus der zweiten Lieferung.',
        source: 'https://fr.wikipedia.org/wiki/T12_AL_et_ex-Prusse',
      },
      'elsass',
    ],
    [
      {
        ...tenderRows.find((r) => r.key === 't161')!,
        ...cabEngine('t161el'),
        serial: '8114',
        since: 1915,
        built: 6,
        assumed: ['Dienstmasse', 'Leistung', 'Anfahrzugkraft', 'Vorräte'],
        info: 'Graffenstaden lieferte sechs verstärkte T 16.1 mit den Nummern 8113 bis 8118 für den schweren Rangierdienst. Die 8114 lief später als 94 1810.',
        source: 'https://fr.wikipedia.org/wiki/T16_et_T16.1_AL_et_ex-Prusse',
      },
      'elsass',
    ],
    [
      {
        ...tenderRows.find((r) => r.key === 't16')!,
        key: 't16el',
        serial: '8105',
        since: 1913,
        built: 12,
        assumed: ['Dienstmasse', 'Leistung', 'Anfahrzugkraft', 'Vorräte'],
        info: 'Die Reichseisenbahnen in Elsaß-Lothringen beschafften 1913 zwölf fünffach gekuppelte Heißdampfloks mit den Nummern 8101 bis 8112.',
        source:
          'https://de.wikipedia.org/wiki/Liste_der_Lokomotiven_in_Elsaß-Lothringen_1871–1938',
      },
      'elsass',
    ],
    [
      {
        ...tenderRows.find((r) => r.key === 't14')!,
        key: 't14el',
        serial: '8521',
        since: 1915,
        built: 40,
        use: 'Erzzüge in Lothringen',
        info: 'Schwere Heißdampf-Tenderlok für die Erzstrecken in Lothringen.',
        source:
          'https://obj.technoseum.de/zeig_start.fau?listex=Inventarnummer&prj=obj&zeig=AVZ%3A1989%2F0897-0118',
      },
      'elsass',
    ],
    [
      {
        ...tenderRows.find((r) => r.key === 't51')!,
        key: 't51o',
        serial: '185',
        since: 1907,
        weight: 53.1,
        built: 20,
        use: 'Personenzüge',
        info: 'Oldenburger Tenderlok nach preußischem Vorbild für den Personenzugdienst.',
        source: 'https://de.wikipedia.org/wiki/Oldenburgische_T_5.1',
      },
      'oldenburg',
    ],
    [
      {
        ...tenderRows.find((r) => r.key === 't13')!,
        key: 't13o',
        serial: '219',
        since: 1911,
        built: 10,
        source:
          'https://de.wikipedia.org/wiki/Liste_der_Lokomotiven_und_Triebwagen_der_Großherzoglich_Oldenburgischen_Eisenbahn',
      },
      'oldenburg',
    ],
    [
      {
        ...tenderRows.find((r) => r.key === 't13')!,
        key: 't13el',
        serial: '7902',
        since: 1914,
        built: 65,
        source:
          'https://de.wikipedia.org/wiki/Liste_der_Lokomotiven_in_Elsaß-Lothringen_1871–1938',
      },
      'elsass',
    ],
    [hotUnion, 'oldenburg'],
    [{ ...hotUnion, key: 't131p', serial: '7910', built: 10 }, 'preussen'],
  ];
