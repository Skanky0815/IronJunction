import type { IndustryId } from '../../shared/types';
import type { GuidePage } from './UiGuide';

export const timetableGuide: GuidePage[] = [
  {
    area: 'kleinwalde-timetable',
    title: 'Einfahrt und Rückfahrt',
    text: 'Wir kommen aus Lindenau und halten auf Gleis 1. Während des Aufenthalts stellen wir die Güterwagen zu. Für die Rückfahrt holen wir die Personenwagen und melden den Zug in Lindenau an. Die Richtzeiten helfen beim Planen. Abfahren dürfen wir nach Freigabe am Signal P.',
  },
];

export const locomotiveGuide: GuidePage[] = [
  {
    area: 'locomotive-motion',
    title: 'Fahrt und Zustand',
    text: '„Geschwindigkeit“ zeigt, wie schnell die Lok fährt. „Zulässig“ zeigt die aktuelle Grenze, etwa durch den Gleisabschnitt oder die Rangierfahrt. Der technische Zustand zeigt den Verschleiß in Prozent.',
  },
  {
    area: 'locomotive-supplies',
    title: 'Vorräte',
    text: 'Die Balken zeigen, wie viel Kohle, Wasser und Sand noch an Bord sind. In Kleinwalde gibt es keine Versorgung für die Lok. In Falkenried füllen Sie die Vorräte auf Bw-Gleis 1 auf: Sand am Sandturm, Wasser am Wasserkran und Kohle an der Bekohlung. Fahren Sie dazu mit der Lok allein im Rangierbetrieb zum jeweiligen Stand.',
  },
  {
    area: 'locomotive-maintenance',
    title: 'Wartung',
    text: 'Unter „Nächste Wartung“ steht, wie viel Fahrzeit oder Strecke bis zum Werkstatttermin bleibt. In Falkenried leeren Sie den Aschkasten an der Schlackegrube auf Bw-Gleis 4. Zur Wartung fährt die Lok in den Lokschuppen oder zum Rauchkammerplatz hinter der Grube.',
  },
];

const materialGuide: Partial<Record<IndustryId, string>> = {
  kwRamp:
    'Links sehen Sie das eingehende Stückgut, in der Mitte die Verarbeitung und rechts Kartoffeln und Getreidesäcke für den Versand. Die beiden gedeckten Wagen gehören an die Rampe.',
  kwCoal:
    'Der offene Kohlewagen gehört an die Ladestraße. Nach dem Entladen steigt der Eingangsvorrat links. Die Verarbeitung verbraucht die Kohle wieder, sobald der Betrieb sie ausliefert.',
  kwLogs:
    'Rechts sehen Sie den Rundholzbestand. Erst wenn die Kolonne Holz auf den Wagen geladen hat, steht dieser zur Abholung bereit.',
};

export function industryGuide(id: IndustryId): GuidePage[] {
  const material = materialGuide[id];
  if (!material) return [];
  return [
    { area: 'industry-flow', title: 'Waren und Verarbeitung', text: material },
    {
      area: 'industry-timeline',
      title: 'Arbeits- und Ladezeiten',
      text: 'Vergleichen Sie die Betriebsuhr mit den Zeitbalken. Die Arbeitszeit gilt für die Verarbeitung im Betrieb. Der Balken „Verladung“ zeigt, wann die Kolonnen Wagen be- oder entladen.',
    },
    {
      area: 'industry-gangs',
      title: 'Kolonnen an der Ladezone',
      text: 'Jede Kolonne arbeitet an einem Wagen. Stellen Sie den Wagen ganz in die passende Ladezone und kuppeln Sie ab. Nach fünf Minuten übernimmt die nächste freie Kolonne während der Verladezeit. Hier sehen Sie, wie viele Kolonnen arbeiten oder frei sind und ob bereits Wagen warten.',
    },
    {
      area: 'industry-transports',
      title: 'Offene Transporte',
      text: 'Unter „Eingang“ steht, was der Betrieb erwartet. „Versand“ zeigt, welche Ware wohin soll. Status und Fortschritt zeigen Ihnen, welche Arbeiten noch offen sind.',
    },
  ];
}

export const radioGuide: GuidePage[] = [
  {
    area: 'radio-messages',
    title: 'Meldungen nachlesen',
    text: 'Oben wählen Sie die Kategorien. Die Meldungen darunter sagen Ihnen zum Beispiel, ob Fritz fertig gekuppelt hat oder warum der Lokführer wartet.',
  },
];

export const handbookGuide: GuidePage[] = [
  {
    area: 'handbook-chapters',
    title: 'Im Handbuch nachschlagen',
    text: 'Unter „Fahrzeuge“ finden Sie die Lokbedienung. „Betrieb“ erklärt das Rangieren und Verladen. Im Kapitel „Stellwerk“ finden Sie die Hebel und den Streckenblock.',
  },
];
