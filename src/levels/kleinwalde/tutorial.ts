import type { TutorialPlan, LessonAction } from '../tutorial';
import { KW_LINE } from '../network/rail-network';
import { passengerEngine } from '../stock';

export const rampTarget = { edgeId: 'kwRamp', distance: 30 };
const hand: LessonAction = {
  kind: 'turnout',
  id: 'W2',
  branch: 'loop',
  label: 'Umfahrt',
  text: 'W2 verbindet die Zufahrt mit dem Ladegleis oder mit Gleis 2. Der linke Abzweig führt zur Umfahrt. So kann die Lok an den am Bahnsteig abgestellten Wagen vorbeifahren.',
};
const loop: LessonAction = {
  kind: 'turnout',
  id: 'W3',
  branch: 'loop',
  label: 'Umfahrt',
  text: 'Am östlichen Ende verbindet W3 das Stumpfgleis mit dem Bahnsteig oder der Umfahrt. Wir brauchen die Stellung zur Umfahrt. Solange ein Rad noch im Weichenbereich steht, bleibt der Handhebel gesperrt.',
};
const platform: LessonAction = {
  kind: 'turnout',
  id: 'W3',
  branch: 'platform',
  label: 'Gleis 1',
  text: 'Wir brauchen W3 jetzt in Richtung Bahnsteig. Damit ist das Stumpfgleis von der Umfahrt getrennt. Das ist der Flankenschutz für unsere Fahrt auf Gleis 1.',
};
const pull: LessonAction = {
  kind: 'pull',
  label: 'Bis vor Ra 10',
  text: 'Beim Ausziehen wechseln wir von einem Gleis auf ein anderes. Dazu muss der ganze Verband westlich von W1 stehen, damit die Weiche frei wird. Das breite blaue Band zeigt das Ausziehgleis bis Ra 10. Der Ring liegt vor der Tafel.',
};
export const tutorial: TutorialPlan = {
  engine: passengerEngine.id,
  signal: 'P',
  portal: KW_LINE,
  exit: 'line',
  direction: -1,
  limit: { marker: 'Ra-Kw', turnout: 'W1', offset: 5, label: 'Vor Ra 10' },
  loop: { edge: 'loop', label: 'Gleis 2 · Umfahrt' },
  completion:
    'Die T 11 ist mit beiden Personenwagen auf dem Weg nach Lindenau. Die drei Güterwagen stehen an der Rampe und an der Ladestraße. Gute Arbeit!',
  timetable: [
    {
      area: 'kleinwalde-timetable',
      title: 'Einfahrt und Rückfahrt',
      text: 'Wir kommen aus Lindenau und halten auf Gleis 1. Während des Aufenthalts stellen wir die Güterwagen zu. Für die Rückfahrt holen wir die Personenwagen und melden den Zug in Lindenau an. Die Richtzeiten helfen beim Planen. Abfahren dürfen wir nach Freigabe am Signal P.',
    },
  ],

  locomotive: [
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
      text: 'Unter „Nächste Wartung“ steht, wie viel Fahrzeit oder Strecke bis zum Werkstatttermin bleibt. Leeren Sie den Aschkasten an der Schlackengrube und reinigen Sie die Rauchkammer am Rauchkammerplatz. Für Wartung und Reparatur fahren Sie in den Lokschuppen.',
    },
  ],

  industry: {
    kwRamp:
      'Links sehen Sie das eingehende Stückgut, in der Mitte die Verarbeitung und rechts Kartoffeln und Getreidesäcke für den Versand. Die beiden gedeckten Wagen gehören an die Rampe.',
    kwCoal:
      'Der offene Kohlewagen gehört an die Ladestraße. Nach dem Entladen steigt der Eingangsvorrat links. Die Verarbeitung verbraucht die Kohle wieder, sobald der Betrieb sie ausliefert.',
    kwLogs:
      'Rechts sehen Sie den Rundholzbestand. Erst wenn die Kolonne Holz auf den Wagen geladen hat, steht dieser zur Abholung bereit.',
  },

  chapters: [
    {
      title: 'Karte und Bedienung',
      steps: [
        {
          kind: 'visit',
          target: 'zoom',
          label: 'Karte erkunden',
          text: 'Guten Morgen! Ich bin Albrecht von Hagen. Heute bringen wir Reisende und Güter nach Kleinwalde. Ziehen Sie die Karte mit der linken Maustaste. Mit dem Mausrad zoomen Sie. Probieren Sie jetzt das Plus rechts aus.',
        },
        {
          kind: 'visit',
          target: 'jump-station',
          label: 'Zum Bahnhof springen',
          text: 'Mit gedrückter rechter Maustaste drehen und neigen Sie die Ansicht. Über die Sprungleiste finden Sie sich wieder zurecht. Klicken Sie oben auf „Bahnhof“.',
        },
        {
          kind: 'visit',
          target: 'jump-Va',
          label: 'Die Strecke finden',
          text: 'Hier endet die Strecke. Am Bahnsteig halten wir, auf Gleis 2 fährt die Lok um die Wagen herum. Gleis 3 führt zu den Betrieben. Springen Sie mit „Vorsignal Va“ zu unserem Zug.',
        },
        {
          kind: 'visit',
          target: 'book',
          label: 'Handbuch und Menü',
          text: 'Das Buch öffnet das Handbuch. Unter „Fahrzeuge“ finden Sie die Bedienung der Lok. Im Menü daneben können Sie die Tastenbelegung ändern. Öffnen Sie das Buch und schließen Sie es wieder.',
        },
        {
          kind: 'visit',
          target: 'tempo',
          label: 'Uhr und Tempo',
          text: 'Va kündigt die Stellung des Einfahrsignals an. Oben rechts sehen Sie Uhr und Pause. Wählen Sie 2× für die Anfahrt. Die Uhr starten wir erst, wenn das Fahrziel steht.',
        },
      ],
    },
    {
      title: 'Fahren und Rangieren',
      steps: [
        {
          kind: 'visit',
          target: 'timetable',
          label: 'Fahrplan lesen',
          text: 'Der Fahrplan verrät uns, wo die Reisenden aussteigen und wann wir ungefähr zurückfahren. Öffnen Sie oben „Fahrplan“ und sehen Sie nach, welches Gleis wir brauchen.',
        },
        { kind: 'interlocking', mode: 'automatic' },
        {
          kind: 'marker',
          id: 'H1',
          label: 'Zur H-Tafel',
          text: 'Für die Einfahrt und das Rangieren arbeitet das Stellwerk automatisch. Wählen Sie den hellblauen Bahnsteigmarker auf Gleis 1 als Fahrziel. Die Zugspitze hält selbstständig an der H-Tafel.',
        },
        {
          kind: 'mode',
          mode: 'shunt',
          text: 'Der letzte Wagen hat die Strecke geräumt. Die Automatik hat für uns zurückgeblockt. Im Handbetrieb drücken Sie dafür am Endfeld „Rückblocken“. Zum Umsetzen der T 11 wählen Sie jetzt im Inspektor „Rangierfahrt“.',
        },
        {
          kind: 'split',
          after: 1,
          remaining: 1,
          text: 'Die Liste „Fahrzeugverband“ zeigt die Fahrzeuge in ihrer aktuellen Reihenfolge. Die Schere trennt jeweils hinter der markierten Zeile. Wir trennen hinter der Lok, damit alle fünf Wagen am Bahnsteig bleiben.',
        },
        {
          kind: 'visit',
          target: 'radio',
          label: 'Betriebsmeldungen',
          text: 'Öffnen Sie „Meldungen“. Im Protokoll stehen Meldungen der Mannschaft und Hinweise, etwa warum eine Fahrt wartet. Schließen Sie das Protokoll danach wieder.',
        },
        {
          kind: 'turnout',
          id: 'W2',
          branch: 'loading',
          label: 'Ladegleis',
          text: 'Die Automatik sichert den Fahrweg. Die Handweiche W2 stellen wir vor Ort zum Ladegleis. So kann aus der Umfahrt keine Bewegung in die Zufahrt geraten, während die Lok das Stumpfgleis anfährt.',
        },
        {
          kind: 'drive',
          edge: 'head',
          distance: 21,
          check: 'clear',
          label: 'Ins Ausziehgleis',
          text: 'Das blaue Band hinter W3 zeigt das kurze Ausziehgleis bis zum Prellbock. Hier passt die einzelne Lok ganz hinter die Weiche. Sobald sie dort steht, können wir W3 umlegen und über Gleis 2 zurückfahren.',
        },
        hand,
        loop,
        {
          kind: 'around',
          label: 'Umfahrt als Rangierauftrag',
          text: 'Wir fahren auf Gleis 2 an den Wagen vorbei und ziehen vor Ra 10 aus, damit der Weg zurück zu Gleis 1 frei wird. Im Rangierauftrag sammeln Sie beide Fahrziele. Der Lokführer fährt sie nach dem Start nacheinander an.',
        },
        platform,
        {
          kind: 'drive',
          edge: 'platform',
          distance: 110,
          check: 'occupied',
          label: 'Zum Zugschluss',
          text: 'Jetzt sind wir am anderen Ende des Zuges. Der offene Kohlewagen ist der erste Wagen, den die Lok von hier erreicht. Klicken Sie bei der Zielwahl auf den Wagen, um Anfahrt und Kuppeln in einem Auftrag zu verbinden.',
        },
        {
          kind: 'couple',
          count: 6,
          text: 'Kuppeln Sie am Kohlewagen an. Die Güterwagen hängen noch an den Personenwagen.',
        },
        {
          kind: 'split',
          after: 2,
          remaining: 4,
          text: 'Das Umsetzen hat die Reihenfolge im Inspektor verändert. Vorn stehen jetzt die beiden Personenwagen. Trennen Sie hinter dem zweiten, damit nur die drei Güterwagen mit zur Laderampe fahren.',
        },
        pull,
      ],
    },
    {
      title: 'Verladen und Betriebe',
      steps: [
        {
          kind: 'visit',
          target: 'industries',
          label: 'Betriebe kennenlernen',
          text: 'Wir müssen entscheiden, welcher Wagen an welche Ladestelle gehört. Öffnen Sie „Betriebe“ und vergleichen Sie Rampe, Ladestraße und Holzplatz. Sehen Sie nach, wo der Kohlewagen entladen wird und wann die Kolonne arbeiten kann.',
        },
        {
          kind: 'turnout',
          id: 'W2',
          branch: 'loading',
          label: 'Ladegleis',
          text: 'Legen Sie W2 geradeaus. Hinter der Kurve liegen Holzplatz, Ladestraße und Rampe.',
        },
        loop,
        {
          kind: 'loading',
          edge: rampTarget.edgeId,
          site: 'kwRamp',
          distance: rampTarget.distance,
          label: 'An die Rampe',
          text: 'Das Paket mit dem Minus am Zeiger markiert die Zustellung zum Entladen. Dort sollen beide gedeckten Wagen an der Rampe stehen. Kuppeln Sie beide ab, damit Ida das Stückgut entladen kann. Die Rückfracht weisen Sie den leeren Wagen unter „Beladen bei …“ selbst zu.',
        },
        {
          kind: 'split',
          after: 2,
          remaining: 2,
          text: 'Trennen Sie hinter den beiden gedeckten Wagen. Der offene Wagen bleibt an der T 11.',
        },
        {
          kind: 'loading',
          edge: 'loading',
          site: 'kwCoal',
          distance: 11,
          offsetByWagon: 'Kohle',
          label: 'Zur Ladestraße',
          text: 'Ziehen Sie den offenen Wagen bis zu Fritz Krolls Kohlebansen zurück. Beide Puffer des Wagens müssen in der Ladezone stehen.',
        },
        {
          kind: 'split',
          after: 1,
          remaining: 1,
          text: 'Trennen Sie die Lok vom Kohlewagen. Die Güterwagen bleiben hier. Nach fünf Minuten beginnen die Kolonnen. Unter „Betriebe“ können Sie die Arbeit später verfolgen.',
        },
        platform,
        pull,
        hand,
        {
          kind: 'drive',
          edge: 'platform',
          distance: 120,
          check: 'occupied',
          label: 'Zu den Personenwagen',
          text: 'Am Bahnsteig warten die beiden Personenwagen. Die Güterwagen stehen jetzt an ihren Ladezonen und bleiben dort für die Kolonnen. Wählen Sie einen Personenwagen als Ziel, um den Zug für die Rückfahrt zusammenzustellen.',
        },
        {
          kind: 'couple',
          count: 3,
          text: 'Kuppeln Sie die beiden Personenwagen an. In der Liste „Fahrzeugverband“ stehen danach drei Fahrzeuge.',
        },
      ],
    },
    {
      title: 'Stellwerk und Ausfahrt',
      steps: [
        { kind: 'interlocking', mode: 'manual' },
        {
          kind: 'reverse',
          label: 'Richtung wechseln',
          text: 'Das Stellwerk arbeitet jetzt im Handbetrieb. Zugmeldung, Streckenblock und Signal P bedienen Sie selbst. Zuerst wechseln wir die Fahrtrichtung, damit die T 11 den Zug anführt.',
        },
        {
          kind: 'mode',
          mode: 'train',
          text: 'Die Rangierarbeit ist erledigt. Wechseln Sie an der Lok zurück zur Zugfahrt.',
        },
        {
          kind: 'dispatch',
          offer:
            'Der Streckenblock steht neutral. Weder wir noch Lindenau dürfen einen Zug schicken. Öffnen Sie Kwf und melden Sie unseren Zug unter „Strecke Lindenau“ mit „Anfragen“ an.',
          permission:
            'Lindenau hat den Zug angenommen. Jetzt brauchen wir die Erlaubnis für die Strecke. Drücken Sie am Blockapparat auf „Empfang“. Das weiße Feld zeigt an, dass wir die Erlaubnis für eine Fahrt haben.',
        },
        {
          kind: 'route',
          text: 'Prüfen Sie den Fahrweg von Gleis 1 zur Strecke und legen Sie den grünen Knebel bei P um. Dadurch wird W1 verriegelt und keine andere Fahrt darf unseren Weg kreuzen. Signal P bleibt bis zur Freigabe auf Halt.',
        },
        {
          kind: 'signal',
          text: 'Die Fahrstraße ist festgelegt. Ziehen Sie jetzt P. Der Lokführer fährt selbstständig bis zum Portal.',
        },
        {
          kind: 'leave',
          label: 'Ausfahrt beobachten',
          text: 'Der Lokführer fährt selbstständig nach Lindenau. Mit „Lok folgen“ bleibt die T 11 im Bild. Sobald der ganze Zug im Portal ist, verschwindet er von der Karte.',
        },
        {
          kind: 'forward',
          label: 'Vorblocken',
          text: 'Der ganze Zug ist ausgefahren. Drücken Sie in Kwf am Anfangsfeld „Vorblocken“. Sobald der letzte Wagen den Abschnitt geräumt hat, blockt die nächste Blockstelle zurück. Für den nächsten Zug brauchen Sie wieder eine Erlaubnis.',
        },
        {
          kind: 'release',
          text: 'Auch der letzte Wagen hat den Fahrweg geräumt. Bringen Sie den Fahrstraßenknebel in Kwf in die Mittelstellung. Damit lösen Sie die Sperre und geben die Weiche für andere Fahrten wieder frei.',
        },
      ],
    },
  ],
};
