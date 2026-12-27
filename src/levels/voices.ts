import type { Greetings } from './greetings';
import type { CharacterId } from '../shared/characters';
import type { Dialect } from '../shared/voice-types';

export type StationVoices = {
  dialect: Dialect;
  welcome: string;
  greetings: Greetings;
  inspector: CharacterId;
  shunter: CharacterId;
  drivers: Readonly<Partial<Record<string, CharacterId>>>;
  relief: readonly [CharacterId, ...CharacterId[]];
  dispatchers?: Readonly<Partial<Record<string, CharacterId>>>;
};

export const regionalCrew = {
  dialect: 'falkenried',
  welcome:
    'Sie übernehmen ab sofort den Bahnhof. Bringen Sie die Züge sicher durch, rangieren Sie die Güterwagen und bedienen Sie die Anschlüsse. Wenn der Betrieb rundläuft, höre ich nichts von Ihnen. Das wäre mir das Liebste.',
  inspector: 'albrecht-von-hagen',
  shunter: 'fritz-mertens',
  relief: [
    'richard-busch',
    'karl-wendt',
    'max-hoffmann',
    'ernst-vogel',
    'wilhelm-becker',
    'august-reuter',
  ],
} as const satisfies Omit<StationVoices, 'drivers' | 'greetings'>;
