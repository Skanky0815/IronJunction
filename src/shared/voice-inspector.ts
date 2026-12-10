import type { LineTable, Vars } from './voice-types';
import { same } from './voice-types';

const QUIPS: Record<string, string> = {
  pwg: 'Der Begleitwagen hat seinen Platz. Nur offenbar nicht in Ihrem Zug.',
  braking:
    'Bremsen sind keine Verzierung. Ihr Zug scheint das anders zu sehen.',
  distribution:
    'Ein Bremser macht noch keinen gebremsten Zug. Das steht so auch in der Vorschrift.',
  pushed:
    'Eine Übergabe zieht man. Geschoben wird im Bahnhof, nicht auf der Strecke.',
  tail: 'Ein Zugschluss ohne Bremse ist ein Schluss, den ich nicht teilen kann.',
  stamp:
    'Ein Zug ohne Stempel ist für die Verwaltung nie gefahren. Die Strafe dagegen sehr wohl.',
  clearance:
    'Ein Bahnhof, in dem sich nichts mehr bewegt, ist ein Museum. Den Eintritt bezahlen Sie.',
};

const quip = (v: Vars) =>
  QUIPS[v.code] ?? 'Ich habe mir erlaubt, das in die Akte aufzunehmen.';

export const INSPECTOR_LINES: LineTable = {
  fine: {
    '*': same((v) => `${quip(v)} ${v.facts}`),
  },
};
