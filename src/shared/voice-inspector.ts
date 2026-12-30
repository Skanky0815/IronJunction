import type { LineTable, Vars } from './voice-types';
import { same } from './voice-types';

const QUIPS: Record<string, string | string[]> = {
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
  'stamp-late': [
    'Der Zug ist längst fort. Schön, dass nun auch Ihr Stempel aufbricht.',
    'Pünktlich fahren kann mancher Zug. Pünktlich stempeln kann offenbar nicht jeder.',
    'So ein Stempel wiegt kaum etwas. Ich staune, wie lange Sie ihn heben mussten.',
  ],
  'cab-signal': [
    'Das Signal stand auf Halt. Sie hingegen nicht.',
    'Halt ist eines der kürzesten Wörter im Signalbuch. Offenbar war es trotzdem zu lang.',
    'Ein Haltsignal ist keine Empfehlung. Ich hielt das bislang für geklärt.',
  ],
  'cab-limit': [
    'Die Tafel steht dort nicht zur Zierde. Sie haben sie im Vorbeifahren dennoch nur bewundert.',
    'Hinter der Tafel endet Ihre Befugnis. Ihre Lok war da wohl anderer Meinung.',
    'Fragen kostet nichts. Nicht zu fragen dagegen schon.',
  ],
  'cab-speed': [
    'Der Geschwindigkeitsmesser ist keine Bestenliste.',
    'Sie waren schnell. Meine Feder war schneller.',
    'Eile ist kein Dienstgrad. Auch nicht im Führerstand.',
  ],
  'defect-boiler': [
    'Eine Dampflok ohne Wasser ist ein Ofen auf Rädern. Ihrer ist nun auch noch kaputt.',
    'Der Kubikmeter Wasser kostet 1,20 M. Sie haben sich für den Kessel entschieden.',
  ],
  'defect-clinker': [
    'Auf Ihrem Rost liegt mehr Schlacke als Kohle. Das Feuer hat daraus seine Schlüsse gezogen.',
    'Eine Schlackengrube beißt nicht. Man darf sie auch besuchen.',
  ],
  'defect-smokebox': [
    'Rauch gehört durch den Schornstein. Sie haben ihm den Weg verbaut.',
    'In dieser Rauchkammer könnte man Kartoffeln anbauen.',
  ],
  'defect-cylinder': [
    'Wasser lässt sich nicht zusammendrücken. Ihr Zylinderdeckel hat es trotzdem versucht.',
    'Sie wollten die Hähne nicht öffnen. Nun ist der ganze Zylinder offen.',
  ],
  'impact-vehicle': [
    'Es heißt ankuppeln. Nicht anklopfen.',
    'Der Wagen stand still. Das war offenbar sein Fehler.',
  ],
  'impact-buffer': [
    'Der Prellbock hat seinen Dienst getan. Damit war er heute der Einzige.',
    'Das Gleis endet dort schon länger. Es hätte Ihnen auffallen können.',
  ],
  clearance:
    'Ein Bahnhof, in dem sich nichts mehr bewegt, ist ein Museum. Den Eintritt bezahlen Sie.',
};

function quip(v: Vars) {
  const lines = [QUIPS[v.code] ?? []].flat();
  return (
    lines[(Number(v.turn) || 0) % lines.length] ??
    'Ich habe mir erlaubt, das in die Akte aufzunehmen.'
  );
}

export const INSPECTOR_LINES: LineTable = {
  fine: {
    '*': same((v) => `${quip(v)} ${v.facts}`),
  },
};
