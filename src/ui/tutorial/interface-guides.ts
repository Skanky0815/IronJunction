import { lessonPlan } from './steps';
import type { IndustryId } from '../../shared/types';
import type { GuidePage } from './UiGuide';

export function industryGuide(
  id: IndustryId,
  s: import('../../shared/types').GameState,
): GuidePage[] {
  const material = lessonPlan(s).industry[id];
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
