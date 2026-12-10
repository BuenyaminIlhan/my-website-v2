import type { SolutionPageText } from '../../solution-page/solution-page';
import { contactDe } from './contact.de';
import { firstStepsDe } from './first-steps.de';
import { firstCallDe } from './first-call.de';
import { afterFirstCall, firstCallStep } from './first-call.en';
import { safetyDe } from './safety.de';

// No example calculation: the offer concept names figures for the enquiry assistant
// only, and a page shows no figures it cannot back.
export const solutionKnowledgeDe: SolutionPageText = {
  name: 'Wissens-Assistent',
  metaTitle: 'Wissens-Assistent für Ihren Betrieb | Softlyx',
  metaDescription:
    'Der Wissens-Assistent beantwortet Fragen Ihres Teams aus Ihren eigenen Unterlagen und nennt die Quelle dazu. ' +
    'Für Betriebe in Siegburg, Köln und Bonn.',
  head: {
    eyebrow: 'Wissens-Assistent',
    title: 'Ihr Team findet die Antwort, ohne Sie anzurufen',
    lead:
      'Wo steht die Preisliste vom Großhändler? Was war mit dem Kunden abgesprochen? Der Wissens-Assistent ' +
      'beantwortet solche Fragen aus den Unterlagen Ihres Betriebs und sagt dazu, wo die Antwort steht. Findet er ' +
      'nichts, sagt er auch das.',
  },
  actions: {
    primary: contactDe.primary,
    secondary: contactDe.secondary,
    whatsappMessage: 'Hallo, ich interessiere mich für den Wissens-Assistenten und möchte gern mit Ihnen darüber sprechen.',
  },
  problem: {
    eyebrowNumber: '01',
    eyebrow: 'Heute',
    heading: 'Alle Fragen landen bei Ihnen',
    lead:
      'Preislisten, Anleitungen, alte Aufträge und Absprachen gibt es alle. Nur liegen sie verstreut: im Ordner, ' +
      'im Postfach, in Chatverläufen und im Kopf einzelner Kollegen. Wer etwas wissen will, ruft den an, der es weiß.',
    moments: [
      {
        time: '07:10',
        text:
          'Der neue Kollege steht beim Kunden vor einer Anlage, die er nicht kennt. Die Anleitung liegt irgendwo ' +
          'im Büro. Er ruft Sie an.',
      },
      {
        time: '11:00',
        text:
          'Ein Kunde meldet sich wegen eines älteren Auftrags. Was damals abgesprochen war, weiß nur ein Kollege, ' +
          'und der ist diese Woche im Urlaub.',
      },
      {
        time: '14:45',
        text:
          'Sie stehen auf der Leiter, und das Telefon klingelt schon wieder. Diesmal geht es um einen Preis, der ' +
          'in einer Liste steht, die nur Sie finden.',
      },
    ],
    cost:
      'Jede dieser Fragen dauert nur ein paar Minuten. Aber jede holt Sie aus der Arbeit, und Ihr Team wartet, bis ' +
      'Sie Zeit haben. Und wenn ein erfahrener Kollege den Betrieb verlässt, geht sein Wissen mit.',
  },
  tasks: {
    eyebrowNumber: '02',
    eyebrow: 'Was er tut',
    heading: 'Was der Assistent für Ihr Team übernimmt',
    lead:
      'Er kennt nur, was Sie ihm geben: Ihre Preislisten, Anleitungen, alten Aufträge und Absprachen. Und er ' +
      'antwortet nur denen, die Sie dafür freischalten.',
    items: [
      {
        title: 'Er sucht, damit Ihr Team es nicht muss',
        body:
          'Ihr Team fragt in eigenen Worten, so wie es einen Kollegen fragen würde. Er sucht die Antwort in den ' +
          'Unterlagen, die Sie ihm gegeben haben.',
      },
      {
        title: 'Er sagt, wo es steht',
        body:
          'Zu jeder Antwort nennt er die Quelle: welche Liste, welcher Auftrag, welche Anleitung. So kann jeder ' +
          'selbst nachsehen.',
      },
      {
        title: 'Er sagt, wenn er nichts findet',
        body:
          'Steht zu einer Frage nichts in Ihren Unterlagen, sagt er das offen. Dann geht die Frage wie bisher an ' +
          'Sie oder an den Kollegen, der es weiß.',
      },
      {
        title: 'Er ist da, wo Ihr Team ist',
        body:
          'Auf dem Handy draußen beim Kunden oder am Rechner im Büro. Eine Frage zu stellen geht so schnell, wie ' +
          'eine Nachricht zu schreiben.',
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
        'Sie erzählen mir, wo Ihr Team heute nach Antworten sucht und wen es dafür anruft. Ich sage Ihnen ' +
          'ehrlich, ob sich der Wissens-Assistent für Sie lohnt.',
      ),
      // Then the way the home page tells it, numbered on from here.
      ...afterFirstCall([
        {
          ...firstStepsDe.steps[0],
          body:
            'Ich schaue mir an, wo bei Ihnen Preislisten, Anleitungen, Aufträge und Absprachen liegen und welche ' +
            'Fragen immer wieder bei Ihnen landen. Danach haben Sie schriftlich, welche Unterlagen der Assistent ' +
            'kennen soll, was sich lohnt und in welchem Rahmen sich der Preis bewegt.',
        },
        {
          ...firstStepsDe.steps[1],
          // Its own line: the offer concept gives this assistant three to four weeks.
          sub: 'Meistens drei bis vier Wochen',
          body:
            'Ich sichte Ihre Unterlagen, lese sie ein und richte die Zugriffsrechte ein, dazu eine Oberfläche für ' +
            'Handy und Büro. Vor dem Start testen wir ihn mit echten Fragen aus Ihrem Team.',
        },
        {
          ...firstStepsDe.steps[2],
          body:
            'Nach dem Start kümmere ich mich um Betrieb, Updates und Verbesserungen. Einmal im Quartal sehen Sie in ' +
            'Zahlen, wie viele Fragen er beantwortet hat und wie oft Ihr Team trotzdem noch bei Ihnen nachfragen musste.',
        },
      ]),
    ],
  },
  benefits: {
    eyebrowNumber: '04',
    eyebrow: 'Nutzen',
    heading: 'Was Ihnen das bringt',
    items: [
      {
        title: 'Weniger Unterbrechungen',
        body:
          'Ihr Telefon klingelt seltener wegen Fragen, deren Antwort längst irgendwo aufgeschrieben ist. Sie bleiben ' +
          'bei der Arbeit, die Sie gerade machen.',
      },
      {
        title: 'Neue Kollegen finden sich schneller zurecht',
        body: 'Wer neu ist, schlägt selbst nach und muss nicht für jede Kleinigkeit jemanden fragen.',
      },
      {
        title: 'Wissen bleibt im Betrieb',
        body:
          'Was aufgeschrieben ist, findet Ihr Team wieder. Auch wenn der Kollege, der es wusste, im Urlaub ist oder ' +
          'den Betrieb verlassen hat.',
      },
      {
        title: 'Antworten, die man nachprüfen kann',
        body:
          'Weil bei jeder Antwort die Quelle steht, muss niemand blind vertrauen. Ein Blick in die Liste oder den ' +
          'Auftrag genügt.',
      },
    ],
  },
  demo: {
    eyebrow: 'Ausprobieren',
    heading: 'Fragen Sie einen Beispielbetrieb',
    lead:
      'Stellen Sie eine Frage, wie sie ein Kollege stellen würde, und sehen Sie, wie die Antwort mit Quelle ' +
      'aussieht. Der Betrieb und seine Unterlagen sind ein Beispiel.',
  },
  safety: {
    eyebrowNumber: '05',
    eyebrow: safetyDe.eyebrow,
    heading: 'Ihr Wissen bleibt bei Ihnen',
    items: [
      {
        title: 'Nur für Ihr Team',
        body:
          'Der Wissens-Assistent ist für Ihren Betrieb da, nicht für die Öffentlichkeit. Fragen stellen kann nur, ' +
          'wen Sie dafür freischalten, und wer worauf zugreifen darf, legen wir beim Einrichten gemeinsam fest.',
      },
      // The home page's "everything in writing", taken over as it is. Its third promise is
      // about customers and does not fit a tool for the own team: this page has its own.
      safetyDe.statements[1],
      {
        title: 'Immer mit Quelle',
        body: 'Ihr Team sieht bei jeder Antwort, woher sie stammt, und kann selbst nachsehen.',
      },
    ],
  },
  questions: {
    eyebrowNumber: '06',
    eyebrow: 'Fragen',
    heading: 'Fragen zum Wissens-Assistenten',
    items: [
      {
        question: 'Woher hat der Assistent seine Antworten?',
        answer:
          'Aus den Unterlagen, die Sie ihm geben: Preislisten, Anleitungen, alte Aufträge, Absprachen. Welche das ' +
          'sind, legen wir gemeinsam fest. Zu jeder Antwort nennt er die Quelle.',
      },
      {
        question: 'Was, wenn er nichts findet?',
        answer:
          'Dann sagt er das, und die Frage geht wie bisher an Sie oder an den Kollegen, der es weiß.',
      },
      {
        question: 'Kann er sich irren?',
        answer:
          'Ja, das kann vorkommen, zum Beispiel wenn eine Unterlage nicht mehr aktuell ist. Deshalb steht bei jeder ' +
          'Antwort, woher sie kommt. Wer unsicher ist, sieht dort nach.',
      },
      {
        question: 'Wer kann ihn benutzen?',
        answer:
          'Nur die Mitarbeiter, die Sie dafür freischalten, auf dem Handy und am Rechner im Büro. Ihre Kunden haben ' +
          'keinen Zugang.',
      },
      {
        question: 'Müssen wir vorher erst alles aufräumen?',
        answer:
          'Nicht vorher. Ich sichte Ihre Unterlagen und lese ein, was gebraucht wird. Welche das sind und was dafür ' +
          'noch fehlt, klären wir im Digital-Check.',
      },
      {
        question: 'Was kostet der Wissens-Assistent?',
        answer:
          'Das hängt davon ab, welche Unterlagen er kennen soll, wo sie heute liegen und wer Zugriff bekommt. Den ' +
          'Preisrahmen kennen Sie nach dem Digital-Check. Bevor wir anfangen, bekommen Sie ein Angebot zum ' +
          'Festpreis, mit festem Termin.',
      },
    ],
  },
  contact: {
    eyebrowNumber: '07',
    eyebrow: 'Kontakt',
    heading: 'Welche Fragen landen bei Ihnen immer wieder?',
    lead:
      'Erzählen Sie es mir in dreißig Minuten, kostenlos. Danach wissen Sie, ob der Wissens-Assistent Ihrem Team ' +
      'die Antworten geben kann, die es heute bei Ihnen sucht.',
  },
};
