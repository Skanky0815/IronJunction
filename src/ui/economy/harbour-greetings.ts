import type { HARBOUR_PEOPLE } from '../../shared/characters';
import type { GreetingTable } from './greeting-texts';

type HarbourPerson = (typeof HARBOUR_PEOPLE)[keyof typeof HARBOUR_PEOPLE];

export const HARBOUR_GREETINGS: Record<HarbourPerson, GreetingTable> = {
  'grete-aalbers': {
    supply: [
      'Bring mir den Kühlwagen an den roten Schuppen auf K1. Das Eis wartet schon.',
      'Den Kühlwagen brauch ick am roten Schuppen, K1. Dit Eis wartet schon.',
    ],
    parked: [
      'Der Kühlwagen steht richtig. Erst eine Lage Eis, dann kommen die Heringe.',
      'Der Kühlwagen steht jut. Erst ’ne Lage Eis, dann komm’n die Heringe.',
    ],
    working: [
      'Wir packen den Fisch in Eis. Lass die Türen noch offen.',
      'Wir packen den Fisch in Eis. Lass die Türen noch uff.',
    ],
    ready: [
      'Auf K1 {stehen} {n} bereit. Bring den Fisch gleich zu Minna an G4.',
      'Uff K1 {stehen} {n} bereit. Bring den Fisch gleich zu Minna an G4.',
    ],
    full: [
      'Der Schuppen ist voll. Die Möwen würden mir gern beim Räumen helfen.',
      'Der Schuppen is voll. Die Möwen würd’n mir jerne beim Räumen helfen.',
    ],
    closed: [
      'Ich habe das Eis abgedeckt. Am Fischschuppen laden wir {hours} Uhr.',
      'Dit Eis hab ick abjedeckt. Am Fischschuppen laden wa {hours} Uhr.',
    ],
    ok: [
      'Heute sind die Möwen lauter als die Händler. Auf K1 ist gerade nichts abzuholen.',
      'Heut sind die Möwen lauter als die Händler. Uff K1 is grad nischt abzuholen.',
    ],
  },
  'hein-timm': {
    supply: [
      'Den Rungenwagen bitte auf F1. Nördlich und südlich der Weiche liegt Holz.',
      'Den Rungenwagen bitte uff F1. Holz liegt uff beeden Seiten von der Weiche.',
    ],
    parked: [
      'Der Rungenwagen passt. Jetzt suche ich den Bleistift, den ich hinterm Ohr habe.',
      'Der Rungenwagen passt. Jetzt such ick den Bleistift, den ick hinterm Ohr hab.',
    ],
    working: [
      'Die langen Bretter kommen nach unten. Lass den Wagen stehen, bis die Ladung fest ist.',
      'Die langen Bretter kommen nach unten. Lass den Wagen stehn, bis allet fest is.',
    ],
    ready: [
      'Das Holz ist verzurrt. Auf F1 {stehen} {n} für den Ladehof bereit.',
      'Dit Holz is fest. Uff F1 {stehen} {n} für den Ladehof bereit.',
    ],
    closed: [
      'Die Säge ruht. Schnittholz verladen wir {hours} Uhr.',
      'Feierabend am Holzplatz. Bretter laden wa {hours} Uhr.',
    ],
    full: [
      'Die Stapel reichen bis ans Dach. Viel mehr Holz bekomme ich hier nicht unter.',
      'Die Stapel reichen bis unters Dach. Mehr Holz krieg ick hier kaum noch unter.',
    ],
    ok: [
      'Ich sortiere die Bretter nach Länge. Auf F1 ist gerade kein Wagen fällig.',
      'Ick sortier die Bretter nach Länge. Uff F1 is grad keen Wagen fällig.',
    ],
  },
  'lotte-wiese': {
    supply: [
      'Stell mir den Gedeckten an F2. Für die Kartoffeln brauche ich ein trockenes Dach.',
      'Den Jedeckten bitte an F2. Die Kartoffeln soll’n trocken bleiben.',
    ],
    parked: [
      'Der Wagen steht an F2. Ich zähle die Säcke noch einmal durch.',
      'Der Wagen steht an F2. Ick zähl die Säcke lieber noch mal durch.',
    ],
    working: [
      'Wir tragen die Kartoffeln hinein. Wer den letzten Sack nimmt, darf die Tür schließen.',
      'Wir tragen die Kartoffeln rin. Wer den letzten Sack nimmt, macht die Tür zu.',
    ],
    ready: [
      'Die Sackzahl stimmt. Auf F2 {stehen} {n} für G4 bereit.',
      'Die Sackzahl stimmt. Uff F2 {stehen} {n} für G4 bereit.',
    ],
    closed: [
      'Das Lagerbuch ist zu. Kartoffeln verladen wir {hours} Uhr.',
      'Dit Lagerbuch is zu. Kartoffeln laden wa {hours} Uhr.',
    ],
    full: [
      'Der letzte freie Platz ist belegt. Jetzt muss erst wieder Ware hinaus.',
      'Der letzte Platz is belegt. Jetzt muss erst wieder wat raus.',
    ],
    ok: [
      'Die Säcke sind gezählt. Sobald der Ladehof bestellt, geht die nächste Partie raus.',
      'Die Säcke sind jezählt. Wenn der Ladehof bestellt, jeht die nächste Partie raus.',
    ],
  },
  'bruno-fast': {
    supply: [
      'Bring die offenen Wagen unter die Trichter auf K2 oder K3. Wir können beide Gleise gleichzeitig bedienen.',
      'Die Offenen unter die Trichter, K2 oder K3. Wir schaffen beede Gleise zugleich.',
    ],
    parked: [
      'Die Wagen stehen unter der Brücke. Gleich geht der Greifer in den Bansen.',
      'Unter der Brücke passt dit. Gleich jeht der Greifer in den Bansen.',
    ],
    working: [
      'Die Kohle läuft. Warte mit dem Abziehen, bis der letzte Trichter leer ist.',
      'Die Kohle läuft. Warte mit dem Abziehn, bis der letzte Trichter leer is.',
    ],
    ready: [
      '{n} {sind} beladen. Schau vor dem Ankuppeln auf den Wagenzettel.',
      '{n} {sind} voll. Kiek vorm Ankuppeln uff den Wagenzettel.',
    ],
    closed: [
      'Der Greifer hängt am Haken. Wir laden {hours} Uhr.',
      'Der Greifer hängt am Haken. Wir laden {hours} Uhr.',
    ],
    full: [
      'Die Bansen sind voll. Die nächste Schute muss warten.',
      'Die Bansen sind voll. Die nächste Schute muss warten.',
    ],
    ok: [
      'Kein Auftrag für die Brücke. Zeit, den Kohlenstaub aus der Mütze zu klopfen.',
      'Keen Auftrag für die Brücke. Zeit, den Staub aus der Mütze zu kloppen.',
    ],
  },
  'johann-bahr': {
    supply: [
      'Ein Gedeckter an L1, bitte. Die Kisten vom Dampfer müssen zum Ladehof.',
      'Einen Jedeckten an L1, bitte. Die Kisten vom Dampfer müssen zum Ladehof.',
    ],
    parked: [
      'Der Wagen liegt gut am Kai. Verzeihung, er steht natürlich.',
      'Der Wagen liegt jut am Kai. Na, steht natürlich. Alte Seemannsgewohnheit.',
    ],
    working: [
      'Wir verstauen das Stückgut. Die Kisten mit Glas kommen ganz zum Schluss.',
      'Wir verstau’n dit Stückjut. Die Kisten mit Glas kommen janz zum Schluss.',
    ],
    ready: [
      'Luken dicht, Türen zu. Auf L1 {stehen} {n} für den Ladehof.',
      'Luken dicht, Türen zu. Uff L1 {stehen} {n} für den Ladehof.',
    ],
    closed: [
      'Die Kräne stehen still. Am Frachtkai laden wir {hours} Uhr.',
      'Die Kräne stehn still. Am Frachtkai laden wa {hours} Uhr.',
    ],
    full: [
      'Der Kai ist voller Kisten. Vom Schiff kommt erst wieder etwas, wenn Platz ist.',
      'Der Kai steht voller Kisten. Vom Dampfer kommt erst wieder wat, wenn Platz is.',
    ],
    ok: [
      'Am Kai ist es ruhig. Ich nutze die Zeit und spleiße ein paar Leinen.',
      'Am Kai is Ruhe. Ick spleiß derweil ’n paar Leinen.',
    ],
  },
  'minna-seidel': {
    supply: [
      'Die Fuhrleute warten an G4. Falls Fisch dabei ist, bring mir den Kühlwagen zuerst.',
      'Die Fuhrleute warten an G4. Wenn Fisch dabei is, bring mir den Kühlwagen zuerst.',
    ],
    parked: [
      'Die Lieferung steht an G4. Ich teile die nächste freie Kolonne ein.',
      'Die Lieferung steht an G4. Ick teil die nächste freie Kolonne ein.',
    ],
    working: [
      'Wir laden an G4 ab. Sobald die Wagen leer sind, gebe ich dir Bescheid.',
      'Wir laden an G4 ab. Sowie die Wagen leer sind, sag ick Bescheid.',
    ],
    closed: [
      'Die Tore sind zu. Wir nehmen deine Wagen {hours} Uhr an.',
      'Die Tore sind zu. Deine Wagen nehmen wa {hours} Uhr an.',
    ],
    ok: [
      'Alle Lieferungen sind verbucht. Das ist der seltene Moment, in dem mein Schreibtisch zu sehen ist.',
      'Allet verbucht. Jetzt sieht man zur Abwechslung mal meinen Schreibtisch.',
    ],
  },
};
