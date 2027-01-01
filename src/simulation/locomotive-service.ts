import { prussianPassengerServices } from './prussian-passenger-services';
import { mecklenburgServices } from './mecklenburg-services';
import { elsassServices } from './elsass-services';
import { oldenburgServices } from './oldenburg-services';
import type { Railway } from '../shared/railways';
import type { TrainCategory } from './train-categories';
export type ServiceClass = {
  categories: TrainCategory[];
  tractiveEffort?: number;
  info: string;
};

const prussianServices: Record<string, ServiceClass> = {
  'T 0': {
    categories: ['P', 'Lz'],
    tractiveEffort: 26,
    info: 'Die T 0 zieht leichte Personenzüge bis 60 km/h. Plane mit einem einzelnen leichten Wagen und kurzen Wegen zur Versorgung.',
  },
  'T 1': {
    categories: ['P', 'Lz'],
    tractiveEffort: 38,
    info: 'Die T 1 rangiert auf kurzen Gleisen und zieht leichte Personenzüge auf Nebenbahnen. Mit 30 km/h eignet sie sich für kurze Strecken.',
  },
  'T 2': {
    categories: ['Lz'],
    tractiveEffort: 55,
    info: 'Die T 2 der Normalbauart rangiert mit zwei gekuppelten Achsen auf kurzen Gleisen. Sie zieht kräftiger als die T 1 und erreicht 40 km/h.',
  },
  'T 4.3': {
    categories: ['P', 'Lz'],
    tractiveEffort: 63,
    info: 'Die T 4.3 zieht leichte Personenzüge bis 75 km/h. Mit 9,76 m Länge eignet sie sich für kurze Bahnsteige auf Nebenbahnen.',
  },
  'T 4.2': {
    categories: ['P', 'Lz'],
    tractiveEffort: 62,
    info: 'Die T 4.2 zieht leichte Personenzüge bis 75 km/h. Die 9,53 m kurze Lok lässt auf Nebengleisen Platz für Wagen. Plane für längere Dienste Wasserhalte ein.',
  },
  'T 4.1': {
    categories: ['P', 'Lz'],
    tractiveEffort: 68,
    info: 'Die T 4.1 zieht Vorortzüge und leichte Personenzüge bis 75 km/h. Mit 9,84 m Länge lässt sie auf kurzen Gleisen Platz für die Wagen.',
  },
  'T 3': {
    categories: ['Lz'],
    tractiveEffort: 70,
    info: 'Dreiachsige Tenderlok für den Verschub und leichte Nebenbahnen. In Falkenried die Rangierlok, die Wagen zustellt, abholt und an die Ladestellen bringt.',
  },
  'T 5.1': {
    categories: ['P', 'Lz'],
    tractiveEffort: 70,
    info: 'Tenderlok für leichte Personen- und Vorortzüge. Mit je einer Laufachse vorn und hinten fährt sie in beiden Richtungen bis zu 75 km/h.',
  },
  'T 5.2': {
    categories: ['P', 'Lz'],
    tractiveEffort: 70,
    info: 'Kurze Tenderlok für leichte Personen- und Vorortzüge bis 75 km/h. Sie führt 500 Liter mehr Wasser mit als die T 5.1.',
  },
  'T 6': {
    categories: ['P', 'Lz'],
    tractiveEffort: 95,
    info: 'Dreizylindrige Stadtbahnlok für Personenzüge bis 75 km/h. Sie beschleunigt schwerere Züge besser als die T 5.2, braucht aber mehr Platz im Gleis.',
  },
  'T 7': {
    categories: ['Üb', 'Lz'],
    tractiveEffort: 80,
    info: 'Die T 7 rangiert und zieht kurze Übergaben mit bis zu 45 km/h. Drei gekuppelte Achsen und 9,56 m Länge eignen sich für kurze Bahnhofsgleise.',
  },
  'T 8': {
    categories: ['P', 'Ng', 'Üb', 'Lz'],
    tractiveEffort: 85,
    info: 'Die T 8 zieht kurze Personen- und Güterzüge mit bis zu 60 km/h. Mit nur 1,4 t Kohle braucht sie auf längeren Diensten regelmäßige Bekohlung.',
  },
  'T 9.1': {
    categories: ['P', 'Ng', 'Üb', 'Lz'],
    tractiveEffort: 85,
    info: 'Tenderlok mit hinterer Laufachse für Personenzüge, Nahgüterzüge und Übergaben. Bei längeren Einsätzen mit 60 km/h regelmäßig Wasser und Kohle nachfassen.',
  },
  'T 9.2': {
    categories: ['P', 'Ng', 'Üb', 'Lz'],
    tractiveEffort: 85,
    info: 'Tenderlok für Personen- und Güterzüge auf Nebenbahnen. Mit vorderer Laufachse erreicht sie 60 km/h. Ihre kleineren Vorräte erfordern häufigere Versorgungsstopps als bei der T 9.3.',
  },
  'T 9.3': {
    categories: ['P', 'Ng', 'Üb', 'Lz'],
    tractiveEffort: 95,
    info: 'Kräftige Tenderlok für Personen- und Güterzüge auf Nebenbahnen. Mit vorderer Laufachse fährt sie in beiden Richtungen gleich gut und braucht keine Drehscheibe.',
  },
  'T 13': {
    categories: ['Ng', 'Üb', 'Lz'],
    tractiveEffort: 115,
    info: 'Vier gekuppelte Achsen machen die T 13 für schweren Verschub, Übergaben und Nahgüterzüge geeignet. Sie erreicht in beiden Richtungen 45 km/h.',
  },
  'T 13.1': {
    categories: ['Ng', 'Üb', 'Lz'],
    tractiveEffort: 115,
    info: 'Die Heißdampflok zieht Nahgüterzüge und Übergaben mit bis zu 45 km/h. Gegenüber der T 13 hat sie mehr Leistung und größere Wasser- und Kohlevorräte.',
  },
  'T 20': {
    categories: ['Dg', 'Ng', 'Üb', 'P', 'Lz'],
    info: 'Die T 20 zieht schwere Güter- und Personenzüge auf Steilstrecken. Sie erreicht 65 km/h und führt 12.000 Liter Wasser und 4 t Kohle mit.',
  },
  'T 16': {
    categories: ['Ng', 'Üb', 'Lz'],
    info: 'Die T 16 eignet sich mit 172 kN Anfahrzugkraft für schweren Verschub, Nahgüterzüge und Übergaben. Sie fährt bis zu 40 km/h und führt 7.000 Liter Wasser und 2,5 t Kohle mit.',
  },
  'T 15': {
    categories: ['Ng', 'Üb', 'Lz'],
    info: 'Die T 15 der Bauart Hagans zieht Nahgüterzüge und Übergaben mit bis zu 40 km/h. Sie führt 7.000 Liter Wasser und 2,5 t Kohle mit.',
  },
  'T 14.1': {
    categories: ['Dg', 'Ng', 'Üb', 'P', 'Lz'],
    info: 'Die T 14.1 zieht Güter- und Personenzüge mit bis zu 70 km/h. Gegenüber der T 14 hat sie 3.000 Liter Wasser und 500 kg Kohle mehr an Bord.',
  },
  'T 14': {
    categories: ['Dg', 'Ng', 'Üb', 'Lz'],
    tractiveEffort: 160,
    info: 'Die T 14 zieht schwere Güterzüge mit bis zu 65 km/h. Sie führt 11.000 Liter Wasser und 4 t Kohle mit.',
  },
  'T 10': {
    categories: ['D', 'E', 'P', 'Lz'],
    tractiveEffort: 110,
    info: 'Die T 10 erreicht 100 km/h und eignet sich für schnelle Personenzüge mit kurzen Wendezeiten. Auf längeren Strecken braucht sie regelmäßige Versorgungshalte.',
  },
  'T 12': {
    tractiveEffort: 110,
    categories: ['E', 'P', 'Ng', 'Üb', 'Lz'],
    info: 'Heißdampf-Tenderlok für Vorortzüge mit vielen Halten. Sie erreicht in beiden Richtungen 80 km/h und kann auch Nahgüterzüge übernehmen.',
  },
  'T 11': {
    categories: ['D', 'E', 'P', 'Ng', 'Üb', 'Lz'],
    tractiveEffort: 110,
    info: 'Tenderlok für den Personenverkehr, ursprünglich für die Berliner Stadtbahn gebaut. Schnell beschleunigend und für Wendezüge ohne Drehen geeignet.',
  },
  'T 18': {
    categories: ['D', 'E', 'P', 'Lz'],
    info: 'Tenderlok für den Personenverkehr. Sie erreicht in beiden Fahrtrichtungen 100 km/h und teilt sich den D-Zug-Dienst mit der P 8.',
  },
  'T 16.1': {
    categories: ['Üb', 'Lz'],
    info: 'Fünffach gekuppelte Tenderlok für den schweren Rangierdienst. Mit 172 kN Anfahrzugkraft zieht sie schwere Übergaben, erreicht aber höchstens 40 km/h.',
  },
  'G 1': {
    categories: ['Ng', 'Üb', 'Lz'],
    tractiveEffort: 62,
    info: 'Die G 1 zieht leichte Nahgüterzüge und Übergaben bis 45 km/h. Ihr zweiachsiger Tender fasst 8.000 Liter Wasser und 4 t Kohle.',
  },
  'G 2': {
    categories: ['Ng', 'Üb', 'P', 'Lz'],
    tractiveEffort: 60,
    info: 'Die G 2 zieht leichte Nahgüterzüge, Übergaben und Personenzüge bis 65 km/h. Ihr dreiachsiger Tender fasst 10.500 Liter Wasser und 5 t Kohle.',
  },
  'G 4.1': {
    categories: ['Ng', 'Üb', 'Lz'],
    tractiveEffort: 86,
    info: 'Die G 4.1 zieht Nahgüterzüge und Übergaben bis 45 km/h. Mit 12.000 Litern Wasser und 5 t Kohle hat sie mehr Wasservorrat als die G 3.',
  },
  'G 5.1': {
    categories: ['Eg', 'Ng', 'Üb', 'P', 'Lz'],
    tractiveEffort: 90,
    info: 'Die G 5.1 zieht Nah- und Eilgüterzüge, Übergaben und Personenzüge bis 65 km/h. Im Tender führt sie 12.000 Liter Wasser und 5 t Kohle mit.',
  },
  'G 7.3': {
    categories: ['Ng', 'Üb', 'Lz'],
    tractiveEffort: 125,
    info: 'Verbundlok mit vorderer Laufachse für Nahgüterzüge und Übergaben. Bei 45 km/h Höchstgeschwindigkeit bietet sie etwas weniger Anfahrzugkraft als die G 7.2.',
  },
  'G 7.2': {
    categories: ['Ng', 'Üb', 'Lz'],
    tractiveEffort: 140,
    info: 'Vierfach gekuppelte Verbundlok für Nahgüterzüge und Übergaben. Bei gleichem Höchsttempo hat sie etwas mehr Leistung als die G 7.1.',
  },
  'G 7.1': {
    categories: ['Ng', 'Üb', 'Lz'],
    tractiveEffort: 140,
    info: 'Vierfach gekuppelte Güterzuglok mit Schlepptender. Um 1920 vor allem im Nahgüterzug- und Übergabedienst eingesetzt.',
  },
  'G 8': {
    categories: ['Dg', 'Ng', 'Üb', 'Lz'],
    tractiveEffort: 150,
    info: 'Vierfach gekuppelte Heißdampflok für Güterzüge und Übergaben. Bei gleichem Höchsttempo hat sie weniger Zugkraft und Vorräte als die G 8.1.',
  },
  'G 9': {
    categories: ['Dg', 'Ng', 'Üb', 'Lz'],
    tractiveEffort: 155,
    info: 'Vierfach gekuppelte Nassdampflok für Güterzüge und Übergaben mit höchstens 45 km/h.',
  },
  'G 8.3': {
    categories: ['Msdz', 'Dg', 'Ng', 'Üb', 'Lz'],
    tractiveEffort: 173,
    info: 'Dreizylinder-Heißdampflok für schwere Güterzüge bis 65 km/h. Der Tender fasst 20.000 Liter Wasser und 6 t Kohle.',
  },
  'G 8.2': {
    categories: ['Msdz', 'Dg', 'Ng', 'Üb', 'Lz'],
    tractiveEffort: 172,
    info: 'Zweizylinder-Heißdampflok für schwere Güterzüge. Sie erreicht 65 km/h und bietet beim Anfahren weniger Zugkraft als die G 8.1.',
  },
  'G 8.1': {
    categories: ['Msdz', 'Dg', 'Ng', 'Üb', 'Lz'],
    info: 'Heißdampf-Güterzuglok für schwere Züge. Zuverlässig und zugkräftig, später auch im schweren Rangierdienst.',
  },
  'G 12.1': {
    categories: ['Msdz', 'Dg'],
    tractiveEffort: 240,
    info: 'Fünffach gekuppelte Drillingslok für schwere Güterzüge auf Steigungen. Die Höchstgeschwindigkeit beträgt 60 km/h.',
  },
  'G 12': {
    categories: ['Msdz', 'Dg'],
    info: 'Drillingslok für schwere Güterzüge. Ihre hohe Zugkraft hilft besonders auf Steigungen.',
  },
  'G 10': {
    categories: ['Msdz', 'Dg'],
    info: 'Fünffach gekuppelte Güterzuglok mit geringer Achslast. Auf Hauptbahnen vor schweren Güterzügen, vereinzelt auch vor Personenzügen.',
  },
  ...prussianPassengerServices,
  'G 3': {
    categories: ['Ng', 'Üb', 'Lz'],
    tractiveEffort: 72,
    info: 'Dreifach gekuppelte Nassdampf-Güterzuglok der 1880er Jahre. Um 1920 nur noch vor leichten Nahgüterzügen und Übergaben; langsam, aber genügsam.',
  },
  'S 1': {
    categories: ['Lz'],
    tractiveEffort: 55,
    info: 'Frühe Schnellzuglok für das Flachland. Die Normalbauart hat zwei gleich große Zylinder und einen dreiachsigen Schlepptender.',
  },
  'S 2': {
    categories: ['S', 'D', 'E', 'P', 'Lz'],
    tractiveEffort: 58,
    info: 'Erfurter Zwillingslok für leichte Schnell-, Eil- und Personenzüge bis 100 km/h. Der dreiachsige Tender fasst 15 m³ Wasser.',
  },
  'S 3': {
    categories: ['S', 'D', 'E', 'Lz'],
    tractiveEffort: 60,
    info: 'Zweizylinder-Verbundlok für leichte Schnell- und Eilzüge im Flachland. Der dreiachsige Tender fasst 15 m³ Wasser.',
  },
  'S 4': {
    categories: ['S', 'D', 'E', 'Lz'],
    tractiveEffort: 65,
    info: 'Heißdampflok für Schnell- und Eilzüge im Flachland. Der vierachsige Tender fasst 16 m³ Wasser.',
  },
  'S 5.1': {
    categories: ['S', 'D', 'E', 'Lz'],
    tractiveEffort: 62.8,
    info: 'Vierzylinder-Verbundlok für Schnell- und Eilzüge im Flachland. Der Tender fasst 16 m³ Wasser.',
  },
  'S 5.2': {
    categories: ['S', 'D', 'E', 'Lz'],
    tractiveEffort: 65,
    info: 'Zweizylinder-Verbundlok für Schnell- und Eilzüge im Flachland. Der Tender fasst 16 m³ Wasser.',
  },
  'S 6': {
    categories: ['S', 'D', 'E', 'Lz'],
    tractiveEffort: 75,
    info: 'Für schnelle und leichte Züge im Flachland. Der Tender fasst 21,5 m³ Wasser. Bei schweren Zügen begrenzen die zwei Kuppelachsen die Zugkraft.',
  },
  'S 7': {
    categories: ['S', 'D', 'E', 'Lz'],
    tractiveEffort: 75,
    info: 'Vierzylinder-Verbundlok für schwere Schnellzüge im Flachland bis 110 km/h. Der Tender fasst 21,5 m³ Wasser und 7 t Kohle.',
  },
  'S 10': {
    categories: ['S', 'D', 'E', 'Lz'],
    tractiveEffort: 110,
    info: 'Vierlingslok für schwere Schnell- und Eilzüge bis 110 km/h. Drei Kuppelachsen helfen beim Anfahren mit schweren Zügen.',
  },
  'S 10.2': {
    categories: ['S', 'D', 'E', 'Lz'],
    tractiveEffort: 110,
    info: 'Dreizylinderlok für schwere Schnell- und Eilzüge bis 120 km/h. Der vierachsige Tender fasst 31,5 m³ Wasser und 7 t Kohle.',
  },
  'S 10.1': {
    categories: ['S', 'D', 'E', 'Lz'],
    tractiveEffort: 115,
    info: 'Vierzylinder-Verbundlok für schwere Schnell- und Eilzüge bis 120 km/h. Sie ist leistungsstärker und mit Tender etwas länger als die S 10.',
  },
  'S 9': {
    categories: ['S', 'D', 'E', 'Lz'],
    tractiveEffort: 100,
    info: 'Vierzylinder-Verbundlok für schwere Schnellzüge im Flachland. Schnell, aber mit wenig Reibungsmasse; rückwärts nur langsam.',
  },
};
type Services = Record<string, ServiceClass>;
export const serviceClasses: Partial<Record<Railway, Services>> = {
  preussen: prussianServices,
  mecklenburg: mecklenburgServices(prussianServices),
  oldenburg: oldenburgServices(prussianServices),
  elsass: elsassServices(prussianServices),
  wuerttemberg: {
    'T 5': {
      categories: ['P', 'E', 'Lz'],
      tractiveEffort: 95,
      info: 'Die T 5 zieht Personen- und Eilzüge und kann am Endbahnhof ohne Drehen zurückfahren.',
    },
    'T 9': {
      ...prussianServices['T 9.3'],
      info: 'Esslingen lieferte zehn T 9 nach dem Vorbild der preußischen T 9.3. Sie zieht Personen- und Güterzüge auf Nebenbahnen mit bis zu 60 km/h.',
    },
    'T 18': {
      categories: prussianServices['T 18'].categories,
      info: 'Die württembergische T 18 erreicht in beiden Fahrtrichtungen 100 km/h und eignet sich für Schnell-, Eil- und Personenzüge.',
    },
    'G 12': prussianServices['G 12'],
  },
  baden: {
    'P 8': {
      categories: prussianServices['P 8'].categories,
      info: 'Die Karlsruher P 8 von 1922 zieht Personen-, Eil- und Schnellzüge. Mit dem Tender voraus ist die Geschwindigkeit begrenzt.',
    },
    'G 12': prussianServices['G 12'],
    'VI b': {
      categories: ['P', 'Ng', 'Üb', 'Lz'],
      info: 'Die VI b fährt Personenzüge bis 80 km/h und übernimmt Nahgüterzüge und Übergaben.',
    },
    'VI c': {
      categories: ['P', 'Ng', 'Üb', 'Lz'],
      tractiveEffort: 110,
      info: 'Die VI c zieht Personenzüge mit bis zu 90 km/h und übernimmt auch Nahgüterzüge und Übergaben. Am Endbahnhof kann sie ohne Drehen zurückfahren.',
    },
  },
  sachsen: {
    'XVIII H': {
      categories: ['S', 'D', 'E', 'Lz'],
      info: 'Die XVIII H zieht Schnell- und Eilzüge auf flachen Hauptstrecken mit bis zu 120 km/h. Der Tender fasst 31 m³ Wasser und 7 t Kohle.',
    },
    'VIII V1': {
      categories: ['S', 'D', 'E', 'Lz'],
      tractiveEffort: 55,
      info: 'Die sächsische VIII V1 zieht leichte Schnell- und Eilzüge mit bis zu 85 km/h. Der dreiachsige Tender fasst 15 m³ Wasser und 5 t Kohle.',
    },
    'XII H2': {
      categories: ['E', 'P', 'Lz'],
      info: 'Der sächsische Rollwagen zieht Personen- und Eilzüge im Hügelland mit bis zu 80 km/h. Der vierachsige Tender fasst 16 m³ Wasser und 5 t Kohle.',
    },
    'XIII H (1917)': prussianServices['G 12.1'],
    'XIII H': prussianServices['G 12'],
    'IV T': {
      categories: ['P', 'Lz'],
      info: 'Die IV T zieht leichte Personenzüge im Vorortverkehr. Sie erreicht in beiden Richtungen 75 km/h.',
    },
    'V T': {
      categories: ['Ng', 'Üb', 'Lz'],
      info: 'Die V T rangiert und zieht leichte Nahgüterzüge und Übergaben. Sie fährt in beiden Richtungen bis zu 40 km/h.',
    },
    'XI HT': {
      categories: ['Dg', 'Ng', 'Üb', 'Lz'],
      tractiveEffort: 175,
      info: 'Die XI HT zieht schwere Güterzüge auf Steigungen. Sie erreicht in beiden Richtungen 45 km/h und führt 8 m³ Wasser und 3 t Kohle mit.',
    },
    'I TV': {
      categories: ['P', 'Ng', 'Üb', 'Lz'],
      tractiveEffort: 85,
      info: 'Die sächsische Meyer-Lok bewältigt enge Kurven mit zwei beweglichen Triebwerken. Sie zieht Personen- und Nahgüterzüge und fährt in beiden Richtungen bis zu 50 km/h.',
    },
  },
  bayern: {
    'Gt 2×4/4': {
      categories: ['Dg', 'Ng', 'Üb', 'Lz'],
      tractiveEffort: 200,
      info: 'Die Mallet-Tenderlok von Maffei verteilt ihre Zugkraft auf zwei Triebwerke mit je vier angetriebenen Achsen. Sie zieht schwere Güterzüge und fährt in beiden Richtungen bis zu 50 km/h.',
    },
    'D II': {
      categories: ['Lz'],
      info: 'Die D II rangiert in beiden Richtungen mit bis zu 45 km/h. Sie ist kürzer und günstiger als die R 3/3, führt aber weniger Wasser und Kohle mit.',
    },
    'R 3/3': {
      categories: ['Lz'],
      tractiveEffort: 80,
      info: 'Die bayerische Rangierlok stellt Wagen im Bahnhof zu und holt sie ab. Mit drei gekuppelten Achsen erreicht sie in beiden Fahrtrichtungen 45 km/h.',
    },
    'D XI': {
      categories: ['P', 'Lz'],
      tractiveEffort: 70,
      info: 'Die D XI zieht Lokalbahnzüge mit bis zu 45 km/h. Drei gekuppelte Achsen und größere Vorräte als beim Glaskasten eignen sich für schwerere Züge.',
    },
    'PtL 2/2': {
      categories: ['P', 'Lz'],
      tractiveEffort: 40,
      info: 'Der Glaskasten zieht kurze Personenzüge auf Lokalbahnen. Mit 50 km/h und kleinen Vorräten eignet er sich für kurze Strecken und leichte Rangierfahrten.',
    },
    'G 5/5': {
      categories: ['Dg', 'Ng', 'Üb', 'Lz'],
      info: 'Die fünffach gekuppelte G 5/5 zieht schwere Güterzüge auf Steigungen.',
    },
    'G 3/4 H': {
      categories: ['Dg', 'Ng', 'Üb', 'Lz'],
      info: 'Die G 3/4 H zieht Güterzüge und übernimmt Übergaben. Sie fährt vorwärts bis zu 65 km/h.',
    },
    'P 3/5 N': {
      categories: ['P', 'E', 'Lz'],
      info: 'Die bayerische Nassdampflok zieht Personen- und Eilzüge mit bis zu 90 km/h. Im vierachsigen Tender führt sie 18,2 m³ Wasser und 6,5 t Kohle mit.',
    },
    'S 3/6': {
      categories: ['S', 'D', 'E', 'Lz'],
      info: 'Bayerische Vierzylinder-Verbundlok für schwere Schnellzüge. Mit drei gekuppelten Treibachsen erreicht sie vorwärts 120 km/h.',
    },
  },
};
