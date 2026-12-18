import type { AreaPageText } from '../../area-page/area-page';
import type { AreaPageKey } from '../route-map';
import { AREA_PLACES_DE } from './area-places.de';

/**
 * The four pages for the places Softlyx works in. Wording approved by the owner on
 * 2026-12-18 (draft in docs/texte/ortsseiten-entwurf.md). Each page tells its own
 * story; no paragraph is shared between them, and the spec checks that.
 * Contact details are not written here: the page takes them from SITE_CONFIG.
 */
export const areaPagesDe: Readonly<Record<AreaPageKey, AreaPageText>> = {
  'software-handwerk-siegburg': {
    city: AREA_PLACES_DE['software-handwerk-siegburg'],
    metaTitle: 'Software für Handwerksbetriebe in Siegburg | Softlyx',
    metaDescription:
      'Aufträge, Termine und Rechnungen in einem System statt auf Zetteln. Softlyx aus Siegburg baut Software ' +
      'und Websites für Handwerksbetriebe vor Ort.',
    head: {
      eyebrow: 'Softlyx in Siegburg',
      title: 'Software für Handwerksbetriebe in Siegburg',
      lead:
        'Softlyx sitzt selbst in Siegburg. Wenn Sie hier einen Betrieb führen, sind wir also Nachbarn, und das ' +
        'merkt man bei der Zusammenarbeit: kurze Wege, eine Telefonnummer, ein Ansprechpartner, der Ihren Alltag kennt.',
    },
    sections: [
      {
        heading: 'Wo es im Betrieb hakt',
        paragraphs: [
          [
            'Der Kunde ruft an, während Sie auf dem Dach oder im Keller stehen. Später kommt eine WhatsApp mit drei ' +
            'Fotos, am Abend eine Mail mit einer Rückfrage. Irgendwer schreibt sich etwas auf einen Zettel, und der ' +
            'liegt am nächsten Morgen im Transporter. So geht in vielen Siegburger Betrieben jeden Tag Zeit verloren. ' +
            'Schlampig arbeitet dabei niemand. Die Informationen landen einfach an zu vielen Stellen.',
          ],
        ],
      },
      {
        heading: 'Was Softlyx daraus macht',
        paragraphs: [
          [
            'Ich baue Ihnen ein System, in dem alles an einem Ort zusammenläuft. Kundendaten und Anfragen (CRM), ' +
            'Aufträge, Material und Rechnungen (ERP), eine App für die Kollegen auf der Baustelle und, wenn Sie das ' +
            'möchten, ein eigener Server, damit Ihre Daten bei Ihnen bleiben. Was Sie schon haben und was gut ' +
            'funktioniert, bleibt. Mehr dazu unter ',
            { text: 'Software und Apps', page: 'software-und-apps' },
            '.',
          ],
          [
            'Viele Betriebe brauchen zusätzlich eine Website, die bei Google gefunden wird, wenn jemand in Siegburg ' +
            'nach einem Elektriker oder Fliesenleger sucht. Auch die baue ich, siehe ',
            { text: 'Website für Handwerker', page: 'website-fuer-handwerker' },
            '. Nach dem Start kümmere ich mich um Wartung und Updates, damit Sie sich darum nicht kümmern müssen.',
          ],
        ],
      },
      {
        heading: 'So fangen wir an',
        paragraphs: [
          [
            'Am Anfang steht der Digital-Check. Wir setzen uns per Live-Meeting zusammen, Sie zeigen mir, wie ein ' +
            'Auftrag heute bei Ihnen durchläuft, und ich sehe, wo es hängt. In Siegburg komme ich auf Wunsch auch ' +
            'gern in den Betrieb. Danach bekommen Sie ein schriftliches Ergebnis mit den Schritten, die sich bei ' +
            'Ihnen am meisten lohnen. Ob Sie danach etwas beauftragen, entscheiden Sie.',
          ],
        ],
      },
      {
        heading: 'Aus Siegburg für die Region',
        paragraphs: [
          [
            'Ich arbeite für Betriebe im ganzen Rhein-Sieg-Kreis, ob in Lohmar, Troisdorf, Hennef oder Sankt ' +
            'Augustin, und genauso für Kunden weiter weg. Wer welche Software bei mir hat, sehen Sie unter ',
            { text: 'Referenzen', page: 'referenzen' },
            '.',
          ],
        ],
      },
    ],
    questions: {
      heading: 'Häufige Fragen',
      items: [
        {
          question: 'Muss ich meine bisherigen Programme wegwerfen?',
          answer:
            'Nein. Wir schauen zuerst, was Sie nutzen. Oft lässt sich das Vorhandene anbinden, und nur die Lücken ' +
            'werden geschlossen.',
        },
        {
          question: 'Wie lange dauert es, bis ich etwas nutzen kann?',
          answer:
            'Das hängt vom Umfang ab. Nach dem Digital-Check wissen Sie, welcher erste Schritt wie lange braucht, ' +
            'und bekommen ein Angebot zum Festpreis.',
        },
        {
          question: 'Kommen Sie auch zu uns nach Siegburg?',
          answer:
            'Ja, wenn es hilft. Vieles klären wir schneller per Live-Meeting, aber in Siegburg und Umgebung bin ich ' +
            'auf Wunsch auch vor Ort.',
        },
      ],
    },
  },

  'software-handwerk-bonn': {
    city: AREA_PLACES_DE['software-handwerk-bonn'],
    metaTitle: 'Software für Handwerksbetriebe in Bonn | Softlyx',
    metaDescription:
      'CRM, ERP und Apps für Handwerksbetriebe in Bonn, Beuel und Bad Godesberg. Weniger Zettel, weniger ' +
      'Rückfragen. Jetzt Digital-Check anfragen.',
    head: {
      eyebrow: 'Softlyx in Bonn',
      title: 'Software für Handwerksbetriebe in Bonn',
      lead:
        'Ob in Beuel, Bad Godesberg, Duisdorf oder in der Innenstadt: Handwerksbetriebe in Bonn haben gut zu tun. ' +
        'Was oft fehlt, ist der Überblick über all die Arbeit.',
    },
    sections: [
      {
        heading: 'Der Alltag, den viele kennen',
        paragraphs: [
          [
            'Ein Auftrag beginnt mit einem Anruf, den die Kollegin im Büro annimmt. Die Details stehen danach in ' +
            'ihrem Notizblock. Der Monteur bekommt die Adresse per WhatsApp, die Maße hat er sich auf einem ' +
            'Lieferschein notiert. Wenn der Kunde zwei Wochen später fragt, was vereinbart war, sucht jemand im ' +
            'Handy, im Postfach und im Ordner. Und wenn die Kollegin krank ist, weiß keiner, wo der Zettel liegt.',
          ],
        ],
      },
      {
        heading: 'Ein System statt vieler Stellen',
        paragraphs: [
          [
            'Softlyx baut Ihnen Software, die genau diese Wege zusammenführt. Jede Anfrage landet an einer Stelle ' +
            'und wird zum Vorgang mit Kunde, Fotos, Terminen und Notizen. Aus dem Vorgang entstehen Angebot, Auftrag ' +
            'und Rechnung, ohne dass jemand etwas abtippt. Die Kollegen draußen sehen auf ihrer App, was heute ' +
            'ansteht, und melden fertige Arbeit direkt zurück. Dahinter steht je nach Bedarf ein CRM für Ihre ' +
            'Kunden, ein ERP für Aufträge und Material und ein eigener Server, auf dem Ihre Daten liegen. Wie das ' +
            'im Einzelnen aussieht, steht unter ',
            { text: 'Software und Apps', page: 'software-und-apps' },
            '.',
          ],
          [
            'Wenn Ihre Website noch aus einer anderen Zeit stammt, baue ich Ihnen eine neue, die in Bonn gefunden ' +
            'wird und Anfragen gleich ins System schickt: ',
            { text: 'Website für Handwerker', page: 'website-fuer-handwerker' },
            '. Wartung und Updates übernehme ich danach auch.',
          ],
        ],
      },
      {
        heading: 'Erst verstehen, dann bauen',
        paragraphs: [
          [
            'Wir beginnen mit dem Digital-Check, in der Regel per Live-Meeting. Sie müssen dafür nicht in ein Büro ' +
            'fahren und auch keinen halben Tag freihalten. Wir gehen gemeinsam durch, wie bei Ihnen ein Auftrag ' +
            'läuft, vom ersten Anruf bis zur bezahlten Rechnung. Wenn es sinnvoll ist, komme ich auch nach Bonn in ' +
            'den Betrieb. Am Ende wissen Sie, wo Sie Zeit verlieren und was sich zuerst lohnt.',
          ],
        ],
      },
      {
        heading: 'Nah genug, um vorbeizukommen',
        paragraphs: [
          [
            'Von Siegburg nach Bonn ist es nicht weit, ein Besuch im Betrieb ist schnell gemacht. Wie andere ' +
            'Betriebe arbeiten, die Software von mir haben, zeigen die ',
            { text: 'Referenzen', page: 'referenzen' },
            '. Für die Badeo GmbH in Heppenheim etwa habe ich die Website und die interne Firmensoftware mit CRM ' +
            'und ERP gebaut.',
          ],
        ],
      },
    ],
    questions: {
      heading: 'Häufige Fragen',
      items: [
        {
          question: 'Ist so eine Software nur etwas für große Betriebe?',
          answer:
            'Nein. Gerade kleine Betriebe verlieren viel Zeit, wenn Informationen hinterherlaufen. Die Software ' +
            'wächst mit Ihnen.',
        },
        {
          question: 'Wo liegen unsere Daten?',
          answer: 'Das entscheiden Sie, auf Wunsch auf einem eigenen Server. Wo und wie, klären wir im Digital-Check.',
        },
        {
          question: 'Können meine Monteure das auf dem Handy nutzen?',
          answer: 'Ja. Die App läuft auf iPhone und Android und ist für den kurzen Blick zwischen zwei Terminen gebaut.',
        },
      ],
    },
  },

  'software-handwerk-koeln': {
    city: AREA_PLACES_DE['software-handwerk-koeln'],
    metaTitle: 'Software für Handwerksbetriebe in Köln | Softlyx',
    metaDescription:
      'Software und Apps für Handwerksbetriebe in Köln: Anfragen, Aufträge und Rechnungen an einem Ort. ' +
      'Digital-Check per Live-Meeting, auf Wunsch vor Ort.',
    head: {
      eyebrow: 'Softlyx in Köln',
      title: 'Software für Handwerksbetriebe in Köln',
      lead:
        'In Köln verbringen Handwerker viel Zeit auf der Straße. Wer morgens von Porz nach Ehrenfeld muss und ' +
        'mittags noch nach Nippes, hat keine Lust, abends im Büro Zettel abzutippen. Genau da setzt Software von ' +
        'Softlyx an.',
    },
    sections: [
      {
        heading: 'Wenn das Büro im Transporter liegt',
        paragraphs: [
          [
            'In vielen Kölner Betrieben ist der Transporter das eigentliche Büro. Dort liegen Aufmaße, Lieferscheine ' +
            'und der Block mit den Rückrufnummern. Anfragen kommen per Telefon, WhatsApp und Mail, und wer gerade ' +
            'unterwegs ist, kann sie nicht sauber festhalten. Das Ergebnis kennen Sie: Rückrufe gehen unter, ' +
            'Angebote dauern zu lange, und die Rechnung wird erst geschrieben, wenn sich der Stapel nicht mehr ' +
            'ignorieren lässt.',
          ],
        ],
      },
      {
        heading: 'Alles an einem Ort, auch unterwegs',
        paragraphs: [
          [
            'Ich baue Ihnen ein System, das auf dem Handy genauso funktioniert wie am Rechner. Eine Anfrage wird an ' +
            'einer Stelle erfasst, mit Fotos und Sprachnotiz, egal wo Sie gerade stehen. Daraus entsteht ein ' +
            'Vorgang, aus dem Vorgang ein Angebot und später die Rechnung. Ihre Kundendaten liegen in einem CRM, ' +
            'Aufträge und Material in einem ERP, und wenn Sie es möchten, läuft alles auf einem eigenen Server. ' +
            'Die Einzelheiten finden Sie unter ',
            { text: 'Software und Apps', page: 'software-und-apps' },
            '.',
          ],
          [
            'Dazu kommt auf Wunsch eine Website, die in Köln bei Google gefunden wird und Anfragen gleich sortiert ' +
            'weitergibt. Mehr dazu unter ',
            { text: 'Website für Handwerker', page: 'website-fuer-handwerker' },
            '. Nach dem Start halte ich alles aktuell und sicher.',
          ],
        ],
      },
      {
        heading: 'Wie wir zusammenkommen',
        paragraphs: [
          [
            'Der erste Schritt ist der Digital-Check. Er läuft meistens per Live-Meeting, damit Sie dafür nicht quer ' +
            'durch die Stadt fahren müssen. Sie zeigen mir, wie Aufträge bei Ihnen heute laufen, ich höre zu und ' +
            'frage nach. Wenn es für das Verständnis hilft, komme ich auch zu Ihnen in den Betrieb. Danach bekommen ' +
            'Sie schriftlich, wo es hakt und womit Sie am besten anfangen. Das Ergebnis gehört Ihnen, auch wenn Sie ' +
            'danach nichts beauftragen.',
          ],
        ],
      },
      {
        heading: 'Köln und das Umland',
        paragraphs: [
          [
            'Softlyx arbeitet von Siegburg aus. Köln liegt nah genug, dass ein Besuch kein Problem ist, ob ' +
            'linksrheinisch oder rechtsrheinisch. Was ich für andere Betriebe gebaut habe, steht unter ',
            { text: 'Referenzen', page: 'referenzen' },
            '.',
          ],
        ],
      },
    ],
    questions: {
      heading: 'Häufige Fragen',
      items: [
        {
          question: 'Brauche ich dafür neue Rechner?',
          answer:
            'Meistens nicht. Die Software läuft im Browser und als App auf den Handys, die Sie schon haben. Was ' +
            'darüber hinaus nötig ist, steht im Ergebnis des Digital-Checks.',
        },
        {
          question: 'Können mehrere Kollegen gleichzeitig damit arbeiten?',
          answer: 'Ja. Jeder sieht, was ihn betrifft, und alle arbeiten mit demselben Stand.',
        },
        {
          question: 'Was kostet das?',
          answer:
            'Das hängt davon ab, was Sie brauchen. Nach dem Digital-Check bekommen Sie ein Angebot zum Festpreis, ' +
            'bevor irgendetwas gebaut wird.',
        },
      ],
    },
  },

  'software-handwerk-sankt-augustin': {
    city: AREA_PLACES_DE['software-handwerk-sankt-augustin'],
    metaTitle: 'Software für Handwerksbetriebe in Sankt Augustin | Softlyx',
    metaDescription:
      'Software, Apps und Websites für Betriebe in Sankt Augustin, Hangelar, Menden und Niederpleis. Aus dem ' +
      'Nachbarort Siegburg. Digital-Check anfragen.',
    head: {
      eyebrow: 'Softlyx in Sankt Augustin',
      title: 'Software für Handwerksbetriebe in Sankt Augustin',
      lead:
        'Sankt Augustin liegt direkt zwischen Siegburg und Bonn, und genau dort arbeiten viele Betriebe, die ihre ' +
        'Kunden in beiden Richtungen haben. Softlyx sitzt im Nachbarort Siegburg. Kürzer geht es kaum.',
    },
    sections: [
      {
        heading: 'Viele Kanäle, kein Überblick',
        paragraphs: [
          [
            'Ein Kunde aus Hangelar schreibt per WhatsApp, einer aus Menden ruft an, ein dritter schickt eine Mail ' +
            'mit Plänen im Anhang. Jeder Kanal ist für sich praktisch. Zusammen sorgen sie dafür, dass niemand mehr ' +
            'genau weiß, was bei welchem Kunden der Stand ist. Wer im Betrieb gerade nicht da war, muss nachfragen. ' +
            'Und spätestens beim Schreiben der Rechnung wird gesucht, meist am Abend, wenn eigentlich Feierabend wäre.',
          ],
        ],
      },
      {
        heading: 'Was Softlyx für Sie baut',
        paragraphs: [
          [
            'Ich baue Software, die all diese Wege an einer Stelle bündelt. Ihre Kunden und deren Geschichte liegen ' +
            'in einem CRM. Aufträge, Termine, Material und Rechnungen liegen in einem ERP, das zu Ihrem Betrieb ' +
            'passt statt umgekehrt. Ihre Mitarbeiter haben eine App für unterwegs, und wenn Sie Wert darauf legen, ' +
            'steht das Ganze auf einem eigenen Server. Einen Überblick gibt die Seite ',
            { text: 'Software und Apps', page: 'software-und-apps' },
            '.',
          ],
          [
            'Wenn Sie zusätzlich eine Website brauchen, die in Sankt Augustin und Umgebung gefunden wird, baue ich ' +
            'auch die: ',
            { text: 'Website für Handwerker', page: 'website-fuer-handwerker' },
            '. Wartung und Updates gehören bei mir dazu. Wenn sich in Ihrem Betrieb etwas ändert, etwa ein neuer ' +
            'Mitarbeiter oder eine neue Leistung, passe ich die Software an, statt dass Sie sich an sie anpassen müssen.',
          ],
        ],
      },
      {
        heading: 'Ein Beispiel aus Sankt Augustin',
        paragraphs: [
          [
            'Für Euro Kurier aus Sankt Augustin habe ich eine für Google optimierte Website gebaut und dazu die ' +
            'interne Software, mit der das Unternehmen Kunden und Aufträge verwaltet (CRM und ERP). Mehr Projekte ' +
            'finden Sie unter ',
            { text: 'Referenzen', page: 'referenzen' },
            '.',
          ],
        ],
      },
      {
        heading: 'Der erste Schritt',
        paragraphs: [
          [
            'Wir starten mit dem Digital-Check. Er läuft in der Regel per Live-Meeting: Sie zeigen mir, wie ein ' +
            'Auftrag heute durch Ihren Betrieb geht, und ich frage nach, wo es dauert. Weil der Weg von Siegburg so ' +
            'kurz ist, komme ich auf Wunsch auch gern vorbei. Am Ende haben Sie schriftlich, welche Schritte sich ' +
            'für Sie lohnen und in welcher Reihenfolge.',
          ],
        ],
      },
    ],
    questions: {
      heading: 'Häufige Fragen',
      items: [
        {
          question: 'Lohnt sich eigene Software für einen kleinen Betrieb?',
          answer:
            'Oft ja, weil sie genau das macht, was Sie brauchen, und nichts, was Sie nicht brauchen. Ob es sich bei ' +
            'Ihnen lohnt, zeigt der Digital-Check.',
        },
        {
          question: 'Können wir klein anfangen?',
          answer:
            'Ja. Viele Betriebe starten mit einem Teil, etwa der Erfassung von Anfragen, und bauen später aus.',
        },
        {
          question: 'Wer kümmert sich, wenn etwas nicht funktioniert?',
          answer: 'Ich. Sie haben einen festen Ansprechpartner und keine Hotline mit Warteschleife.',
        },
      ],
    },
  },
};

/** The closing part, the same on all four pages. */
export const areaContactDe = {
  heading: 'Lassen Sie uns über Ihren Betrieb sprechen',
  lead: 'Rufen Sie an oder schreiben Sie mir. Den nächsten Schritt besprechen wir dann gemeinsam.',
  cta: 'Digital-Check anfragen',
  phoneLabel: 'Telefon',
  mailLabel: 'E-Mail',
  questionsEyebrow: 'Fragen',
} as const;
