import { coalTarget, rampTarget } from './loading-targets';
import { visibleRadioEvents } from '../radio/radio-filter-store';
import type { GameState } from '../../shared/types';
import { inZone } from '../../simulation/cargo';
import { KW_LINE } from '../../simulation/kleinwalde-line';
import { consistLength } from '../../simulation/track';
import { shuntingOrder } from '../../simulation/shunting-plan';
import {
  busy,
  couple,
  dispatch,
  drive,
  front,
  locomotive,
  interlocking,
  mode,
  release,
  route,
  signal,
  split,
  turnout,
  type ShuntDrive,
  type Step,
} from './steps';

const occupied: Step['done'] = (_, c) => c.stopReason === 'occupied';
const hand = () =>
  turnout(
    'W2',
    'loop',
    'Umfahrt',
    'W2 verbindet die Zufahrt mit dem Ladegleis oder mit Gleis 2. Der linke Abzweig führt zur Umfahrt. So kann die Lok an den am Bahnsteig abgestellten Wagen vorbeifahren.',
  );

const east = (loop: boolean) =>
  turnout(
    'W3',
    loop ? 'loop' : 'platform',
    loop ? 'Umfahrt' : 'Gleis 1',
    loop
      ? 'Am östlichen Ende verbindet W3 das Stumpfgleis mit dem Bahnsteig oder der Umfahrt. Wir brauchen die Stellung zur Umfahrt. Solange ein Rad noch im Weichenbereich steht, bleibt der Handhebel gesperrt.'
      : 'Wir brauchen W3 jetzt in Richtung Bahnsteig. Damit ist das Stumpfgleis von der Umfahrt getrennt. Das ist der Flankenschutz für unsere Fahrt auf Gleis 1.',
  );

function pull(s: GameState) {
  const clearance = s.network.turnouts.find((t) => t.switchId === 'W1')!
    .clearance.line;
  const ra = s.network.stopMarkers.find((m) => m.id === 'Ra-Kw')!.position
    .distance;
  return drive(
    'Bis vor Ra 10',
    'Beim Ausziehen wechseln wir von einem Gleis auf ein anderes. Dazu muss der ganze Verband westlich von W1 stehen, damit die Weiche frei wird. Das breite blaue Band zeigt das Ausziehgleis bis Ra 10. Der Ring liegt vor der Tafel.',
    'line',
    ra + 5,
    (s, c) =>
      front(s, c).direction === -1 &&
      front(s, c).distance >= ra &&
      front(s, c).distance + consistLength(s, c) <
        s.network.edges.line.geometry.length - clearance,
  );
}

function visit(
  visit: NonNullable<Step['visit']>,
  label: string,
  text: string,
): Step {
  return { visit, label, text, done: () => false };
}

function introduction(): Step[] {
  return [
    visit(
      'zoom',
      'Karte erkunden',
      'Guten Morgen! Ich bin Albrecht von Hagen. Heute bringen wir Reisende und Güter nach Kleinwalde. Ziehen Sie die Karte mit der linken Maustaste. Mit dem Mausrad zoomen Sie. Probieren Sie jetzt das Plus rechts aus.',
    ),
    visit(
      'jump-station',
      'Zum Bahnhof springen',
      'Mit gedrückter rechter Maustaste drehen und neigen Sie die Ansicht. Über die Sprungleiste finden Sie sich wieder zurecht. Klicken Sie oben auf „Bahnhof“.',
    ),
    visit(
      'jump-Va',
      'Die Strecke finden',
      'Hier endet die Strecke. Am Bahnsteig halten wir, auf Gleis 2 fährt die Lok um die Wagen herum. Gleis 3 führt zu den Betrieben. Springen Sie mit „Vorsignal Va“ zu unserem Zug.',
    ),
    ...interfaceTour(),
  ];
}

function interfaceTour(): Step[] {
  return [
    visit(
      'book',
      'Handbuch und Menü',
      'Das Buch öffnet das Handbuch. Unter „Fahrzeuge“ finden Sie die Bedienung der Lok. Im Menü daneben können Sie die Tastenbelegung ändern. Öffnen Sie das Buch und schließen Sie es wieder.',
    ),
    visit(
      'tempo',
      'Uhr und Tempo',
      'Va kündigt die Stellung des Einfahrsignals an. Oben rechts sehen Sie Uhr und Pause. Wählen Sie 2× für die Anfahrt. Die Uhr starten wir erst, wenn das Fahrziel steht.',
    ),
  ];
}

function arrival(s: GameState): Step[] {
  const { edgeId, distance } = s.network.stopMarkers.find(
    (marker) => marker.platform,
  )!.position;
  return [
    visit(
      'timetable',
      'Fahrplan lesen',
      'Der Fahrplan verrät uns, wo die Reisenden aussteigen und wann wir ungefähr zurückfahren. Öffnen Sie oben „Fahrplan“ und sehen Sie nach, welches Gleis wir brauchen.',
    ),
    interlocking('automatic'),
    drive(
      'Zur H-Tafel',
      'Für die Einfahrt und das Rangieren arbeitet das Stellwerk automatisch. Wählen Sie den hellblauen Bahnsteigmarker auf Gleis 1 als Fahrziel. Die Zugspitze hält selbstständig an der H-Tafel.',
      edgeId,
      distance,
    ),
    ...stopAtPlatform(),
  ];
}

function stopAtPlatform(): Step[] {
  return [
    mode(
      'shunt',
      'Der letzte Wagen hat die Strecke geräumt. Die Automatik hat für uns zurückgeblockt. Im Handbetrieb drücken Sie dafür am Endfeld „Rückblocken“. Zum Umsetzen der T 11 wählen Sie jetzt im Inspektor „Rangierfahrt“.',
    ),
    split(
      1,
      1,
      'Die Liste „Fahrzeugverband“ zeigt die Fahrzeuge in ihrer aktuellen Reihenfolge. Die Schere trennt jeweils hinter der markierten Zeile. Wir trennen hinter der Lok, damit alle fünf Wagen am Bahnsteig bleiben.',
    ),
    {
      ...visit(
        'radio',
        'Funk und Meldungen',
        'Öffnen Sie „Funk“. Im Protokoll stehen Meldungen der Mannschaft und Hinweise, etwa warum eine Fahrt wartet. Schließen Sie das Protokoll danach wieder.',
      ),
      done: (s) => !visibleRadioEvents(s).length,
    },
  ];
}

function around(s: GameState): Step[] {
  return [
    turnout(
      'W2',
      'loading',
      'Ladegleis',
      'Die Automatik sichert den Fahrweg. Die Handweiche W2 stellen wir vor Ort zum Ladegleis. So kann aus der Umfahrt keine Bewegung in die Zufahrt geraten, während die Lok das Stumpfgleis anfährt.',
    ),
    drive(
      'Ins Ausziehgleis',
      'Das blaue Band hinter W3 zeigt das kurze Ausziehgleis bis zum Prellbock. Hier passt die einzelne Lok ganz hinter die Weiche. Sobald sie dort steht, können wir W3 umlegen und über Gleis 2 zurückfahren.',
      'head',
      21,
      (s, c) => front(s, c).distance > consistLength(s, c) + 3,
    ),
    hand(),
    east(true),
    aroundByOrder(s),
    east(false),
    ...takeFreight(s),
  ];
}

function shuntingWaypoints(s: GameState): [ShuntDrive, ShuntDrive] {
  const ra = s.network.stopMarkers.find((m) => m.id === 'Ra-Kw')!.position;
  return [
    {
      kind: 'drive',
      edgeId: 'loop',
      distance: s.network.edges.loop.geometry.length / 2,
      label: 'Gleis 2 · Umfahrt',
    },
    {
      kind: 'drive',
      edgeId: ra.edgeId,
      distance: ra.distance + 5,
      label: 'Vor Ra 10',
    },
  ];
}

function aroundByOrder(s: GameState): Step {
  const pullOut = pull(s);
  return {
    label: 'Umfahrt als Rangierauftrag',
    text: 'Wir fahren auf Gleis 2 an den Wagen vorbei und ziehen vor Ra 10 aus, damit der Weg zurück zu Gleis 1 frei wird. Im Rangierauftrag sammeln Sie beide Fahrziele. Der Lokführer fährt sie nach dem Start nacheinander an.',
    shunting: shuntingWaypoints(s),
    done: (state, c) => {
      const order = shuntingOrder(state, 't11-01');
      return (
        order?.status === 'done' &&
        order.steps[0]?.kind === 'drive' &&
        order.steps[0].edgeId === 'loop' &&
        pullOut.done(state, c)
      );
    },
  };
}

function takeFreight(s: GameState): Step[] {
  return [
    drive(
      'Zum Zugschluss',
      'Jetzt sind wir am anderen Ende des Zuges. Der offene Kohlewagen ist der erste Wagen, den die Lok von hier erreicht. Klicken Sie bei der Zielwahl auf den Wagen, um Anfahrt und Kuppeln in einem Auftrag zu verbinden.',
      'platform',
      110,
      occupied,
    ),
    couple(
      6,
      'Kuppeln Sie am Kohlewagen an. Die Güterwagen hängen noch an den Personenwagen.',
    ),
    split(
      2,
      4,
      'Das Umsetzen hat die Reihenfolge im Inspektor verändert. Vorn stehen jetzt die beiden Personenwagen. Trennen Sie hinter dem zweiten, damit nur die drei Güterwagen mit zur Laderampe fahren.',
    ),
    pull(s),
  ];
}

function delivery(s: GameState): Step[] {
  return [
    visit(
      'industries',
      'Betriebe kennenlernen',
      'Wir müssen entscheiden, welcher Wagen an welche Ladestelle gehört. Öffnen Sie „Betriebe“ und vergleichen Sie Rampe, Ladestraße und Holzplatz. Sehen Sie nach, wo der Kohlewagen entladen wird und wann die Kolonne arbeiten kann.',
    ),
    turnout(
      'W2',
      'loading',
      'Ladegleis',
      'Legen Sie W2 geradeaus. Hinter der Kurve liegen Holzplatz, Ladestraße und Rampe.',
    ),
    east(true),
    ...unload(s),
  ];
}

function unload(s: GameState): Step[] {
  return [
    drive(
      'An die Rampe',
      'Das Paket mit dem Minus am Zeiger markiert die Zustellung zum Entladen. Dort sollen beide gedeckten Wagen an der Rampe stehen. Wenn Sie sie abkuppeln, kann Ida das Stückgut entladen und die Rückfracht bereitstellen.',
      rampTarget.edgeId,
      rampTarget.distance,
      (s) =>
        s.orders.filter((o) => o.site === 'kwRamp').every((o) => inZone(s, o)),
    ),
    split(
      2,
      2,
      'Trennen Sie hinter den beiden gedeckten Wagen. Der offene Wagen bleibt an der T 11.',
    ),
    ...coal(s),
  ];
}

function coal(s: GameState): Step[] {
  const goal = coalTarget(s);
  return [
    drive(
      'Zur Ladestraße',
      'Ziehen Sie den offenen Wagen bis zu Fritz Krolls Kohlebansen zurück. Beide Puffer des Wagens müssen in der Ladezone stehen.',
      goal.edgeId,
      goal.distance,
      (s) => s.orders.some((o) => o.site === 'kwCoal' && inZone(s, o)),
    ),
    split(
      1,
      1,
      'Trennen Sie die Lok vom Kohlewagen. Die Güterwagen bleiben hier. Nach fünf Minuten beginnen die Kolonnen. Unter „Betriebe“ können Sie die Arbeit später verfolgen.',
    ),
  ];
}

function attachCoaches(s: GameState): Step[] {
  return [
    east(false),
    pull(s),
    hand(),
    drive(
      'Zu den Personenwagen',
      'Am Bahnsteig warten die beiden Personenwagen. Die Güterwagen stehen jetzt an ihren Ladezonen und bleiben dort für die Kolonnen. Wählen Sie einen Personenwagen als Ziel, um den Zug für die Rückfahrt zusammenzustellen.',
      'platform',
      120,
      occupied,
    ),
    couple(
      3,
      'Kuppeln Sie die beiden Personenwagen an. In der Liste „Fahrzeugverband“ stehen danach drei Fahrzeuge.',
    ),
  ];
}

function departure(): Step[] {
  return [interlocking('manual'), ...prepareTrain(), ...prepareExit()];
}

function prepareTrain(): Step[] {
  return [
    {
      label: 'Richtung wechseln',
      text: 'Das Stellwerk arbeitet jetzt im Handbetrieb. Zugmeldung, Streckenblock und Signal P bedienen Sie selbst. Zuerst wechseln wir die Fahrtrichtung, damit die T 11 den Zug anführt.',
      command: (_, c) => ({ type: 'reverse', consistId: c.id }),
      done: (s, c) => front(s, c).direction === -1,
    },
    mode(
      'train',
      'Die Rangierarbeit ist erledigt. Wechseln Sie an der Lok zurück zur Zugfahrt.',
    ),
  ];
}

function prepareExit(): Step[] {
  return [
    ...dispatch(),
    route(
      'P',
      'Prüfen Sie den Fahrweg von Gleis 1 zur Strecke und legen Sie den grünen Knebel bei P um. Dadurch wird W1 verriegelt und keine andere Fahrt darf unseren Weg kreuzen. Signal P bleibt bis zur Freigabe auf Halt.',
    ),
    signal(
      'P',
      'Die Fahrstraße ist festgelegt. Ziehen Sie jetzt P. Der Lokführer fährt selbstständig bis zum Portal.',
    ),
    ...leave(),
  ];
}

function leave(): Step[] {
  return [
    {
      label: 'Ausfahrt beobachten',
      text: 'Der Lokführer fährt selbstständig nach Lindenau. Mit „Lok folgen“ bleibt die T 11 im Bild. Sobald der ganze Zug im Portal ist, verschwindet er von der Karte.',
      done: (_, c) => c.offstage === KW_LINE,
    },
    {
      label: 'Vorblocken',
      text: 'Der ganze Zug ist ausgefahren. Drücken Sie in Kwf am Anfangsfeld „Vorblocken“. Sobald der letzte Wagen den Abschnitt geräumt hat, blockt die nächste Blockstelle zurück. Für den nächsten Zug brauchen Sie wieder eine Erlaubnis.',
      command: (_, c) => ({
        type: 'forwardBlock',
        lineId: KW_LINE,
        consistId: c.id,
      }),
      done: (s) =>
        !s.lineBlocks.some(
          (l) =>
            l.id === KW_LINE &&
            ['sent', 'outgoing'].includes(l.block?.kind ?? ''),
        ),
    },
    release('P'),
  ];
}

export function course(s: GameState) {
  const chapters: [string, Step[]][] = [
    ['Karte und Bedienung', introduction()],
    ['Fahren und Rangieren', [...arrival(s), ...around(s)]],
    ['Verladen und Betriebe', [...delivery(s), ...attachCoaches(s)]],
    ['Stellwerk und Ausfahrt', departure()],
  ];
  return chapters.flatMap(([chapter, steps], i) =>
    steps.map((step, j) => ({
      ...step,
      chapter,
      number: i + 1,
      part: j + 1,
      total: steps.length,
    })),
  );
}

export function progress(s: GameState, steps: Step[], index: number) {
  const c = locomotive(s);
  if (busy(s, c)) {
    if (steps[index]?.departureSignal && c.journey?.edgeId === 'line')
      return index + 1;
    return index;
  }
  while (steps[index]?.done(s, c)) index++;
  return index;
}
