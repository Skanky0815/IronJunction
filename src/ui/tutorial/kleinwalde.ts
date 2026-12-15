import type { GameState } from '../../shared/types';
import { inZone } from '../../simulation/cargo';
import { loadingZone } from '../../simulation/loading-zones';
import { consistLength } from '../../simulation/track';
import {
  busy,
  couple,
  dispatch,
  drive,
  front,
  locomotive,
  mode,
  release,
  route,
  signal,
  split,
  turnout,
  type Step,
} from './steps';

const occupied: Step['done'] = (_, c) => c.stopReason === 'occupied';
const platform = () =>
  turnout(
    'W1',
    'platform',
    'Gleis 1',
    'Stellen Sie W1 zurück zum Bahnsteig. Dort wartet der Rest unseres Zuges.',
  );
const east = () =>
  turnout(
    'W3',
    'platform',
    'Gleis 1',
    'Stellen Sie W3 am anderen Bahnhofsende für den Flankenschutz wieder auf Gleis 1.',
  );
const hand = () =>
  turnout(
    'W2',
    'loop',
    'Umfahrt',
    'Legen Sie die Handweiche W2 am Gleis auf den linken Abzweig zur Umfahrt.',
  );

function pull(s: GameState) {
  const clearance = s.network.turnouts.find((t) => t.switchId === 'W1')!
    .clearance.line;
  const ra = s.network.stopMarkers.find((m) => m.id === 'Ra-Kw')!.position
    .distance;
  return drive(
    'Bis vor Ra 10',
    'Ziehen Sie über W1 hinaus. Klicken Sie etwa fünf Meter vor der Rangierhalttafel Ra 10 ins Gleis. Erst wenn der letzte Puffer die Weiche geräumt hat, dürfen wir sie umlegen.',
    'line',
    ra + 5,
    (s, c) =>
      front(s, c).direction === -1 &&
      front(s, c).distance >= ra &&
      front(s, c).distance + consistLength(s, c) <
        s.network.edges.line.geometry.length - clearance,
  );
}

function arrival(): Step[] {
  return [
    route(
      'A',
      'Vor Ihnen liegt die Hebelbank. A ist das Einfahrsignal, Gleis 1 liegt am Bahnsteig. Klicken Sie auf den grünen Fahrstraßenknebel bei A. Er verriegelt die Weichen für die Einfahrt.',
    ),
    signal(
      'A',
      'Der Fahrweg ist gesichert. Ziehen Sie den Signalhebel A. Das Vorsignal Va kündigt dem Lokführer jetzt die Fahrt an.',
    ),
    drive(
      'Zur H-Tafel',
      'Die H-Tafel am Bahnsteig markiert den Halteplatz der Zugspitze. Klicken Sie auf Gleis 1 direkt neben der Tafel. Der Lokführer bremst selbst.',
      'platform',
      136,
    ),
    ...stopAtPlatform(),
  ];
}

function stopAtPlatform(): Step[] {
  return [
    release('A'),
    mode(
      'shunt',
      'Die Reisenden steigen aus. Wählen Sie an der Lok „Rangierfahrt“. Jetzt bringen wir die T 11 ans andere Zugende.',
    ),
    split(
      1,
      1,
      'Klicken Sie in der Verbandsliste direkt hinter der Lok auf die Schere „Hier trennen“. Alle fünf Wagen bleiben am Bahnsteig.',
    ),
  ];
}

function around(s: GameState): Step[] {
  return [
    turnout(
      'W2',
      'loading',
      'Ladegleis',
      'Zuerst der Flankenschutz. Klicken Sie direkt am Gleis auf den Handhebel von W2. Geradeaus geht es zum Ladegleis. Diese Weiche hat keinen Hebel im Stellwerk.',
    ),
    drive(
      'Ins Ausziehgleis',
      'Fahren Sie mit der Lok über W3 ins kurze Stumpfgleis. Lassen Sie vor dem Prellbock Platz.',
      'head',
      21,
      (s, c) => front(s, c).distance > consistLength(s, c) + 3,
    ),
    ...runRound(s),
  ];
}

function runRound(s: GameState): Step[] {
  return [
    hand(),
    turnout(
      'W3',
      'loop',
      'Umfahrt',
      'Jetzt ist W3 frei. Stellen Sie im Stellwerk Kwf die Weiche 3 zur Umfahrt.',
    ),
    turnout(
      'W1',
      'lead',
      'Gleis 2',
      'Auch am Westende muss der Weg stimmen. Stellen Sie Weiche 1 zum zweiten Gleis.',
    ),
    pull(s),
    platform(),
    east(),
    ...takeFreight(s),
  ];
}

function takeFreight(s: GameState): Step[] {
  return [
    drive(
      'Zum Zugschluss',
      'Fahren Sie auf Gleis 1 an den offenen Kohlewagen heran. Die Lok hält zum Kuppeln selbst an.',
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
      'Die beiden Personenwagen stehen jetzt vorn in der Liste. Trennen Sie nach dem zweiten. Die drei Güterwagen bleiben bei der Lok.',
    ),
    pull(s),
  ];
}

function delivery(s: GameState, offset: number): Step[] {
  return [
    turnout(
      'W1',
      'lead',
      'Zufahrt',
      'Für die Zustellung brauchen wir die Zufahrt zu Gleis 3. Stellen Sie W1 zum Abzweig.',
    ),
    turnout(
      'W2',
      'loading',
      'Ladegleis',
      'Legen Sie W2 geradeaus. Hinter der Kurve liegen Holzplatz, Ladestraße und Rampe.',
    ),
    turnout(
      'W3',
      'loop',
      'Umfahrt',
      'Eine Weiche fehlt noch. Stellen Sie W3 zur Umfahrt, damit der Flankenschutz stimmt.',
    ),
    ...unload(s, offset),
  ];
}

function unload(s: GameState, offset: number): Step[] {
  return [
    drive(
      'An die Rampe',
      'Schieben Sie die beiden gedeckten Wagen bis an die markierte Rampenkante. Ida nimmt Stückgut an und gibt Kartoffeln und Getreidesäcke mit.',
      'kwRamp',
      30,
      (s) =>
        s.orders.filter((o) => o.site === 'kwRamp').every((o) => inZone(s, o)),
    ),
    split(
      2,
      2,
      'Trennen Sie hinter den beiden gedeckten Wagen. Der offene Wagen bleibt an der T 11.',
    ),
    ...coal(s, offset),
  ];
}

function coal(s: GameState, offset: number): Step[] {
  return [
    drive(
      'Zur Ladestraße',
      'Ziehen Sie den offenen Wagen bis zu Fritz Krolls Kohlebansen zurück. Beide Puffer des Wagens müssen in der Ladezone stehen.',
      'loading',
      s.network.edges.loading.geometry.length + 11 - offset,
      (s) => s.orders.some((o) => o.site === 'kwCoal' && inZone(s, o)),
    ),
    split(
      1,
      1,
      'Kuppeln Sie die Lok ab. Bleiben Sie gleich hier, wir brauchen den offenen Wagen noch.',
    ),
    {
      label: 'Kohle abladen',
      text: 'Nach fünf Minuten beginnt die Kolonne. Unter „Betriebe“ sehen Sie, wie der Kohlevorrat wächst. Für die Wartezeit empfehle ich oben 8×.',
      done: (s) => s.orders.some((o) => o.commodity === 'Rundholz'),
    },
  ];
}

function collection(s: GameState, offset: number): Step[] {
  return [
    couple(
      2,
      'Fritz Kroll hat die Kohle abgeladen. Kuppeln Sie den leeren Wagen wieder an. Wir sparen uns eine Leerfahrt und nehmen Holz mit.',
    ),
    drive(
      'Zum Holzplatz',
      'Ziehen Sie den offenen Wagen zwischen die Grenzsteine am Holzplatz. Dort wartet Hannes Brink.',
      'loading',
      loadingZone(s.network, 'loading').high - 1 - offset,
      (s) => s.orders.some((o) => o.commodity === 'Rundholz' && inZone(s, o)),
    ),
    split(1, 1, 'Wieder abkuppeln. Die Kolonne braucht den Wagen für sich.'),
    {
      label: 'Rückfracht laden',
      text: 'Sehen Sie die Stapel kleiner werden? Wir warten auf alle drei Wagen. Prüfen Sie unter „Betriebe“ den Fortschritt und nutzen Sie bei Bedarf 8×.',
      done: (s) =>
        s.orders.length === 3 && s.orders.every((o) => o.phase === 'ready'),
    },
    couple(2, 'Die Stämme sind fest. Kuppeln Sie zuerst den Holzwagen an.'),
    ...returnToTrain(s),
  ];
}

function returnToTrain(s: GameState): Step[] {
  return [
    east(),
    drive(
      'Zu den gedeckten Wagen',
      'Schieben Sie den Holzwagen zur Rampe bis an die beiden gedeckten Wagen.',
      'kwRamp',
      27,
      occupied,
    ),
    couple(
      4,
      'Kuppeln Sie die beiden Wagen an. Jetzt haben wir alle drei Güterwagen beisammen.',
    ),
    ...attachCoaches(s),
  ];
}

function attachCoaches(s: GameState): Step[] {
  return [
    pull(s),
    hand(),
    platform(),
    drive(
      'Zu den Personenwagen',
      'Schieben Sie die Güterwagen auf Gleis 1 an die wartenden Personenwagen.',
      'platform',
      120,
      occupied,
    ),
    couple(
      6,
      'Kuppeln Sie die Personenwagen an und prüfen Sie die Reihenfolge. Die Lok soll bei der Ausfahrt an der Spitze stehen.',
    ),
  ];
}

function departure(): Step[] {
  return [
    {
      label: 'Richtung wechseln',
      text: 'Zum Schluss wechseln wir die Fahrtrichtung. Die T 11 führt den Zug zurück auf die Strecke.',
      command: (_, c) => ({ type: 'reverse', consistId: c.id }),
      done: (s, c) => front(s, c).direction === -1,
    },
    mode(
      'train',
      'Die Rangierarbeit ist erledigt. Wechseln Sie an der Lok zurück zur Zugfahrt.',
    ),
    ...dispatch(),
    route(
      'P',
      'Sperren Sie die Ausfahrt ab P. Damit blocken Sie die Strecke automatisch vor. Beobachten Sie das Anfangsfeld im Blockapparat.',
    ),
    signal(
      'P',
      'Das rote Anfangsfeld zeigt die vorgeblockte Strecke. Ziehen Sie nun den Signalhebel P für die Ausfahrt.',
    ),
    ...leave(),
  ];
}

function leave(): Step[] {
  return [
    drive(
      'Auf die Strecke',
      'Setzen Sie das Fahrziel hinter dem Einschnitt am Ende der Strecke. Wir fahren mit allen fünf Wagen aus.',
      'line',
      10,
      (s, c) =>
        front(s, c).direction === -1 &&
        front(s, c).distance <= 20 &&
        c.vehicleIds.length === 6,
    ),
    release('P'),
  ];
}

export function course(s: GameState) {
  const offset = s.vehicles['t11-01'].length + s.vehicles['wagen-03'].length;
  const chapters: [string, Step[]][] = [
    ['Einfahrt', arrival()],
    ['Lok umsetzen', around(s)],
    ['Wagen zustellen', delivery(s, offset)],
    ['Rückfracht abholen', collection(s, offset)],
    ['Ausfahrt', departure()],
  ];
  return chapters.flatMap(([chapter, steps]) =>
    steps.map((step) => ({ ...step, chapter })),
  );
}

export function progress(s: GameState, steps: Step[], index: number) {
  const c = locomotive(s);
  if (busy(s, c)) return index;
  while (steps[index]?.done(s, c)) index++;
  return index;
}
