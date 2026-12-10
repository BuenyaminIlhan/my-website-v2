import type { SolutionPageText } from '../../solution-page/solution-page';
import { contactDe } from './contact.de';
import { firstStepsDe } from './first-steps.de';
import { firstCallDe } from './first-call.de';
import { afterFirstCall, firstCallStep } from './first-call.en';
import { safetyDe } from './safety.de';

export const solutionEnquiryDe: SolutionPageText = {
  name: 'Anfrage-Assistent',
  metaTitle: 'Anfrage-Assistent für Ihren Betrieb | Softlyx',
  metaDescription:
    'Der Anfrage-Assistent nimmt Anfragen entgegen, fragt nach, was fehlt, und bereitet Ihre Antwort vor. Für ' +
    'Betriebe in Siegburg, Köln und Bonn.',
  head: {
    eyebrow: 'Anfrage-Assistent',
    title: 'Anfragen, die vollständig bei Ihnen ankommen',
    lead:
      'Ihre Kunden schreiben, wann es ihnen passt: abends, am Wochenende, zwischen zwei Terminen. Der ' +
      'Anfrage-Assistent antwortet sofort, fragt nach, was noch fehlt, sortiert die Anfrage und bereitet Ihre ' +
      'Antwort vor. Sie lesen, ändern, was Sie ändern wollen, und schicken ab.',
  },
  actions: {
    primary: contactDe.primary,
    secondary: contactDe.secondary,
    whatsappMessage: 'Hallo, ich interessiere mich für den Anfrage-Assistenten und möchte gern mit Ihnen darüber sprechen.',
  },
  problem: {
    eyebrowNumber: '01',
    eyebrow: 'Heute',
    heading: 'Ein ganz normaler Tag mit Anfragen',
    lead:
      'Anfragen kommen nicht dann, wenn Sie Zeit haben. Sie kommen über das Telefon, per Mail, über WhatsApp und ' +
      'das Formular auf Ihrer Website. Und fast immer fehlt etwas.',
    moments: [
      {
        time: '07:40',
        text:
          'Auf der Baustelle sehen Sie auf dem Handy eine Anfrage, die gestern Abend über Ihre Website kam. Sie ' +
          'haben die Hände voll. Antworten können Sie frühestens heute Abend.',
      },
      {
        time: '12:30',
        text: 'In der Mittagspause lesen Sie eine Mail: „Was kostet ein neues Bad?“ Keine Adresse, keine Maße, keine Fotos.',
      },
      {
        time: '20:15',
        text:
          'Am Abend sitzen Sie am Schreibtisch, rufen zurück, fragen nach und warten auf Antworten. Das Angebot ' +
          'schreiben Sie dann am nächsten Abend.',
      },
    ],
    cost:
      'Jede unvollständige Anfrage kostet einen Rückruf, oft zwei. Das summiert sich, Woche für Woche, und meistens ' +
      'geht es vom Feierabend ab. Und wer zu lange auf eine Antwort wartet, fragt beim Nächsten an.',
  },
  tasks: {
    eyebrowNumber: '02',
    eyebrow: 'Was er tut',
    heading: 'Was der Assistent für Sie übernimmt',
    lead:
      'Er arbeitet nur mit dem, was Sie ihm freigeben: Ihre Leistungen, Ihr Einzugsgebiet und die Fragen, die Sie ' +
      'selbst stellen würden.',
    items: [
      {
        title: 'Er antwortet sofort',
        body:
          'Auf Ihrer Website, auch abends und am Wochenende. Übliche Fragen beantwortet er aus Ihren Angaben, zum ' +
          'Beispiel, ob Sie in den Ort des Kunden fahren oder wie es nach der Anfrage weitergeht.',
      },
      {
        title: 'Er fragt nach, was fehlt',
        body:
          'Was soll gemacht werden, wo und bis wann? Gibt es Fotos oder Maße? Er stellt die Rückfragen, die Sie ' +
          'sonst am Telefon stellen.',
      },
      {
        title: 'Er sortiert, was reinkommt',
        body:
          'Anfragen von der Website, auf Wunsch auch per Mail und aus Nachrichten, landen an einer Stelle, sortiert ' +
          'nach Art und Dringlichkeit. Sie sehen auf einen Blick, was heute noch eine Antwort braucht.',
      },
      {
        title: 'Er bereitet Ihre Antwort vor',
        body:
          'Zu jeder vollständigen Anfrage liegt ein Entwurf bereit: die Antwort an den Kunden oder ein Angebot mit ' +
          'Ihren Vorlagen. Sie prüfen, ändern und schicken selbst ab.',
      },
    ],
  },
  steps: {
    eyebrowNumber: '03',
    eyebrow: firstStepsDe.eyebrow,
    heading: firstStepsDe.heading,
    items: [
      firstCallStep(
        firstCallDe,
        'Sie erzählen mir, was mit Anfragen passiert, die abends oder am Wochenende kommen. Ich sage Ihnen ehrlich, ' +
          'ob sich der Anfrage-Assistent für Sie lohnt.',
      ),
      // Then the way the home page tells it, numbered on from here.
      ...afterFirstCall([
        {
          ...firstStepsDe.steps[0],
          body:
            'Ich schaue mir an, wie Anfragen heute bei Ihnen ankommen und wo sie hängen bleiben. Danach haben Sie ' +
            'schriftlich, was der Assistent für Sie tun soll, was sich lohnt und in welchem Rahmen sich der Preis ' +
            'bewegt.',
        },
        {
          ...firstStepsDe.steps[1],
          body:
            'Ich richte den Assistenten mit Ihren Inhalten ein und baue ihn in Ihre Website ein. Vor dem Start testen ' +
            'wir ihn gemeinsam mit echten Fragen aus Ihrem Alltag.',
        },
        {
          ...firstStepsDe.steps[2],
          body:
            'Nach dem Start kümmere ich mich um Betrieb, Updates und Verbesserungen. Einmal im Quartal sehen Sie in ' +
            'Zahlen, wie viele Anfragen er beantwortet hat und wie viele davon vollständig bei Ihnen ankamen.',
        },
      ]),
    ],
  },
  benefits: {
    eyebrowNumber: '04',
    eyebrow: 'Nutzen',
    heading: 'Was Sie davon haben',
    items: [
      {
        title: 'Keine Anfrage bleibt liegen',
        body:
          'Auch die Anfrage, die am Samstagabend über Ihre Website kommt, bekommt eine Antwort und liegt am Montag ' +
          'vollständig vor.',
      },
      {
        title: 'Weniger hinterhertelefonieren',
        body:
          'Was Sie für ein Angebot brauchen, ist meistens schon da. Sie greifen zum Telefon, wenn es wirklich etwas ' +
          'zu besprechen gibt.',
      },
      {
        title: 'Ihre Kunden warten nicht',
        body:
          'Wer über Ihre Website anfragt, bekommt sofort eine Antwort und weiß, wie es weitergeht. Nicht erst am nächsten Werktag.',
      },
      {
        title: 'Sie entscheiden in Ruhe',
        body:
          'Sie sehen morgens, was hereingekommen ist, und entscheiden, wen Sie zurückrufen und wem Sie ein Angebot ' +
          'schicken.',
      },
    ],
    example: {
      label: 'Rechenbeispiel, keine Messung',
      text:
        'Angenommen, bei Ihnen kommen 15 Anfragen pro Woche an, und vollständige Angaben sparen Ihnen bei jeder eine ' +
        'Viertelstunde Nachfragen. Dann sind das rund 16 Stunden im Monat. Wie es bei Ihnen wirklich aussieht, ' +
        'sehen wir uns im Digital-Check gemeinsam an.',
    },
  },
  demo: {
    eyebrow: 'Ausprobieren',
    heading: 'Schreiben Sie einem Beispielbetrieb',
    lead:
      'Stellen Sie eine Anfrage, wie ein Kunde es tun würde, und sehen Sie, wie der Assistent nachfragt und was am ' +
      'Ende im Büro ankommt. Der Betrieb ist ein Beispiel.',
  },
  safety: {
    eyebrowNumber: '05',
    eyebrow: safetyDe.eyebrow,
    heading: 'Was bei Ihnen bleibt',
    items: [
      {
        title: 'Verbindliches nur mit Ihrem Okay',
        body:
          'Übliche Fragen beantwortet der Assistent selbst, aus dem, was Sie freigegeben haben. Angebote, Termine ' +
          'und Zusagen gehen erst raus, wenn Sie sie abschicken.',
      },
      // The other two are the home page's own promises, taken over as they are.
      ...safetyDe.statements.slice(1),
    ],
  },
  questions: {
    eyebrowNumber: '06',
    eyebrow: 'Fragen',
    heading: 'Fragen zum Anfrage-Assistenten',
    items: [
      {
        question: 'Antwortet der Assistent meinen Kunden selbst?',
        answer:
          'Ja, auf die üblichen Fragen und mit Rückfragen, und zwar nur aus dem, was Sie ihm freigegeben haben. ' +
          'Ein Angebot, einen Termin oder eine Zusage schickt er nicht von sich aus. Das machen Sie.',
      },
      {
        question: 'Was, wenn er etwas nicht weiß?',
        answer:
          'Er antwortet nur aus dem, was Sie ihm freigegeben haben. Weiß er etwas nicht, sagt er das ehrlich und ' +
          'gibt die Frage an Sie weiter.',
      },
      {
        question: 'Über welche Wege kommen die Anfragen?',
        answer:
          'Am Anfang steht meistens Ihre Website. Mail und Nachrichten wie WhatsApp können dazukommen. Was davon für ' +
          'Sie sinnvoll ist, klären wir im Digital-Check.',
      },
      {
        question: 'Merken meine Kunden, dass eine Software antwortet?',
        answer:
          'Ja, das steht dabei. Und wer lieber mit einem Menschen sprechen möchte, bekommt den Weg zu Ihnen gezeigt.',
      },
      {
        question: 'Brauche ich dafür eine neue Website?',
        answer:
          'In der Regel nicht. Der Assistent wird in Ihre bestehende Website eingebaut. Ist sie dafür nicht ' +
          'geeignet, erfahren Sie das vorher im Digital-Check.',
      },
      {
        question: 'Was kostet der Anfrage-Assistent?',
        answer:
          'Das hängt davon ab, über welche Wege Ihre Anfragen kommen und was der Assistent wissen muss. Den ' +
          'Preisrahmen kennen Sie nach dem Digital-Check. Bevor wir anfangen, bekommen Sie ein Angebot zum ' +
          'Festpreis, mit festem Termin.',
      },
    ],
  },
  contact: {
    eyebrowNumber: '07',
    eyebrow: 'Kontakt',
    heading: 'Wie kommen Ihre Anfragen heute an?',
    lead:
      'Erzählen Sie es mir in dreißig Minuten, kostenlos. Danach wissen Sie, ob der Anfrage-Assistent zu Ihrem ' +
      'Betrieb passt.',
  },
};
