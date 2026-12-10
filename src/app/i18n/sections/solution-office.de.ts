import type { SolutionPageText } from '../../solution-page/solution-page';
import { contactDe } from './contact.de';
import { firstStepsDe } from './first-steps.de';
import { firstCallDe } from './first-call.de';
import { afterFirstCall, firstCallStep } from './first-call.en';
import { safetyDe } from './safety.de';

// No example calculation: the offer concept names figures for the enquiry assistant
// only, and a page shows no figures it cannot back.
export const solutionOfficeDe: SolutionPageText = {
  name: 'Büro-Assistent',
  metaTitle: 'Büro-Assistent für Ihren Betrieb | Softlyx',
  metaDescription:
    'Der Büro-Assistent macht aus Sprachnotiz oder Foto einen Entwurf für Angebot, Bericht oder Beleg. Sie ' +
    'geben frei. Für Betriebe in Siegburg, Köln und Bonn.',
  head: {
    eyebrow: 'Büro-Assistent',
    title: 'Vom Aufmaß zum Angebot, noch am selben Tag',
    lead:
      'Sie sprechen nach dem Termin kurz ins Handy oder machen ein paar Fotos. Der Büro-Assistent macht daraus ' +
      'einen Entwurf: ein Angebot in Ihrem Layout und mit Ihren Preisen, einen Bericht oder einen erfassten ' +
      'Beleg. Sie oder Ihr Büro lesen drüber, ändern, was nicht passt, und geben frei. Abgeschickt wird erst dann.',
  },
  actions: {
    primary: contactDe.primary,
    secondary: contactDe.secondary,
    whatsappMessage: 'Hallo, ich interessiere mich für den Büro-Assistenten und möchte gern mit Ihnen darüber sprechen.',
  },
  problem: {
    eyebrowNumber: '01',
    eyebrow: 'Heute',
    heading: 'Der Tag endet am Schreibtisch',
    lead:
      'Tagsüber wird gemessen, besprochen und gearbeitet. Aufgeschrieben wird das meiste später: Aufmaß, Notizen ' +
      'und Belege stecken auf Zetteln, im Handy und im Kopf, und irgendwann muss jemand alles abtippen.',
    moments: [
      {
        time: '09:15',
        text:
          'Beim Kunden nehmen Sie das Aufmaß für neue Fenster. Die Maße stehen auf einem Zettel, die Wünsche des ' +
          'Kunden merken Sie sich.',
      },
      {
        time: '16:30',
        text:
          'Auf dem Beifahrersitz liegen die Lieferscheine vom Tag. Sie wandern ins Büro, und dort tippt sie jemand ' +
          'von Hand ab.',
      },
      {
        time: '21:00',
        text:
          'Nach dem Abendessen sitzen Sie am Schreibtisch und tippen das Aufmaß ab. Das Angebot schaffen Sie heute ' +
          'nicht mehr. Es geht ein paar Tage später raus.',
      },
    ],
    cost:
      'So wird jedes Angebot zweimal geschrieben: einmal auf dem Zettel, einmal am Rechner. Das kostet Abende, ' +
      'und beim Abtippen schleichen sich Fehler ein, die später Nachfragen bringen. Und wer sein Angebot Tage ' +
      'später schickt, ist selten der Erste.',
  },
  tasks: {
    eyebrowNumber: '02',
    eyebrow: 'Was er tut',
    heading: 'Was der Assistent für Sie vorbereitet',
    lead:
      'Er arbeitet in Ihrer App oder Web-App, mit Ihren eigenen Vorlagen und Preisen. Er schreibt den Entwurf, ' +
      'und was davon rausgeht, entscheiden Sie.',
    items: [
      {
        title: 'Aus der Sprachnotiz wird ein Angebot',
        body:
          'Sie sprechen das Aufmaß nach dem Termin ins Handy. Daraus entsteht ein Angebotsentwurf mit den ' +
          'Positionen aus Ihrer Notiz und den Preisen aus Ihrer eigenen Liste.',
      },
      {
        title: 'Aus dem Foto wird ein erfasster Beleg',
        body:
          'Ein Foto vom Lieferschein oder von der Quittung genügt. Der Assistent liest die Angaben heraus und trägt ' +
          'sie als Entwurf ein. Ihr Büro prüft nur noch.',
      },
      {
        title: 'Aus ein paar Sätzen wird ein Bericht',
        body:
          'Was beim Kunden erledigt wurde, sprechen Sie oder Ihr Team nach dem Einsatz kurz ein. Daraus wird ein ' +
          'Bericht im Entwurf, den im Büro jemand liest und freigibt.',
      },
      {
        title: 'Er hält sich an Ihre Vorlagen',
        body:
          'Ihr Layout, Ihre Vorlagen, Ihre Preisliste. Der Entwurf sieht aus wie ein Angebot aus Ihrem Büro, weil ' +
          'er aus Ihren eigenen Unterlagen entsteht.',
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
        'Sie erzählen mir, welche Schreibarbeit Sie und Ihr Team heute am meisten Zeit kostet. Ich sage Ihnen ' +
          'ehrlich, ob sich der Büro-Assistent für Sie lohnt.',
      ),
      // Then the way the home page tells it, numbered on from here.
      ...afterFirstCall([
        {
          ...firstStepsDe.steps[0],
          body:
            'Ich schaue mir an, wie bei Ihnen aus einem Aufmaß ein Angebot wird und wo Notizen, Berichte und Belege ' +
            'von Hand abgetippt werden. Danach haben Sie schriftlich, womit der Assistent anfangen soll, was sich ' +
            'lohnt und in welchem Rahmen sich der Preis bewegt.',
        },
        {
          ...firstStepsDe.steps[1],
          // Its own line: with the software built in, two to four weeks would not hold.
          sub: 'Mit festem Termin',
          body:
            'Ich baue die Funktion in Ihre App oder Web-App ein und verbinde sie mit Ihrer Preisliste und Ihren ' +
            'Vorlagen. Gibt es noch keine Software, auf der sie aufsetzen kann, gehört sie zum Projekt. Vor dem ' +
            'Start zeige ich Ihrem Team, wie es geht.',
        },
        {
          ...firstStepsDe.steps[2],
          body:
            'Nach dem Start kümmere ich mich um Betrieb, Updates und Verbesserungen. Einmal im Quartal sehen Sie in ' +
            'Zahlen, wie lange es vom Termin bis zum verschickten Angebot dauert und wie viele Stunden Schreibarbeit ' +
            'pro Woche noch anfallen.',
        },
      ]),
    ],
  },
  benefits: {
    eyebrowNumber: '04',
    eyebrow: 'Nutzen',
    heading: 'Was sich für Sie ändert',
    items: [
      {
        title: 'Angebote am selben Tag',
        body:
          'Der Entwurf entsteht direkt nach dem Termin. So kann Ihr Angebot noch am selben Tag beim Kunden sein, ' +
          'und wer zuerst schickt, ist oft im Vorteil.',
      },
      {
        title: 'Feierabend ohne Schreibtisch',
        body: 'Das Abtippen am Abend fällt weg. Sie lesen einen Entwurf, statt ein Angebot von vorn zu schreiben.',
      },
      {
        title: 'Weniger Tippfehler, weniger Nachfragen',
        body:
          'Die Maße kommen aus Ihrer Notiz, die Preise aus Ihrer Liste. Was nicht zweimal geschrieben wird, kann ' +
          'auch nicht falsch abgeschrieben werden.',
      },
      {
        title: 'Ihr Büro prüft nur noch',
        body:
          'Belege und Berichte kommen als Entwurf an. Ihr Büro kontrolliert und gibt frei, statt alles von Hand ' +
          'zu erfassen.',
      },
    ],
  },
  demo: {
    eyebrow: 'Ausprobieren',
    heading: 'Von der Sprachnotiz zum Entwurf',
    lead:
      'Hören Sie eine kurze Sprachnotiz von unterwegs und sehen Sie, welcher Entwurf daraus entsteht und wie er ' +
      'auf die Freigabe wartet. Der Betrieb ist ein Beispiel.',
  },
  safety: {
    eyebrowNumber: '05',
    eyebrow: safetyDe.eyebrow,
    heading: 'Die Freigabe bleibt bei Ihnen',
    items: [
      {
        title: 'Entwürfe, keine Entscheidungen',
        body:
          'Der Assistent schreibt vor. Ob ein Angebot, ein Bericht oder ein Beleg so stimmt, entscheiden Sie oder ' +
          'Ihr Büro, und abgeschickt wird erst nach Ihrer Freigabe.',
      },
      // The other two are the home page's own promises, taken over as they are.
      ...safetyDe.statements.slice(1),
    ],
  },
  questions: {
    eyebrowNumber: '06',
    eyebrow: 'Fragen',
    heading: 'Fragen zum Büro-Assistenten',
    items: [
      {
        question: 'Schickt der Assistent Angebote selbst an meine Kunden?',
        answer:
          'Nein. Er bereitet den Entwurf vor, und Sie oder Ihr Büro schicken ihn ab, wenn er stimmt. Bis dahin ' +
          'bleibt er ein Entwurf.',
      },
      {
        question: 'Brauche ich dafür eine eigene App?',
        answer:
          'Der Assistent ist eine Funktion in Ihrer App oder Web-App. Haben Sie schon eine Lösung von mir, kommt er ' +
          'als Ausbaustufe dazu. Gibt es noch keine passende Software, gehört sie zum Projekt. Was davon für Sie ' +
          'gilt, klären wir im Digital-Check.',
      },
      {
        question: 'Woher kennt er meine Preise?',
        answer:
          'Aus Ihrer eigenen Preisliste und Ihren Vorlagen. Beides binde ich beim Einrichten an, damit der Entwurf ' +
          'so aussieht und so rechnet wie ein Angebot aus Ihrem Büro.',
      },
      {
        question: 'Was, wenn ein Entwurf nicht stimmt?',
        answer:
          'Dann ändern Sie ihn, bevor er rausgeht. Genau dafür ist die Freigabe da: Jeder Entwurf wird gelesen, ' +
          'bevor ihn ein Kunde sieht.',
      },
      {
        question: 'Kann mein Team ihn auch nutzen?',
        answer:
          'Ja. Wer draußen arbeitet, spricht seine Notizen ein, und im Büro wird geprüft und freigegeben. Vor dem ' +
          'Start zeige ich allen, wie es geht.',
      },
      {
        question: 'Was kostet der Büro-Assistent?',
        answer:
          'Das hängt davon ab, welche Unterlagen er vorbereiten soll und ob es schon eine Software gibt, auf der er ' +
          'aufsetzen kann. Den Preisrahmen kennen Sie nach dem Digital-Check. Bevor wir anfangen, bekommen Sie ein ' +
          'Angebot zum Festpreis, mit festem Termin.',
      },
    ],
  },
  contact: {
    eyebrowNumber: '07',
    eyebrow: 'Kontakt',
    heading: 'Wie wird bei Ihnen aus dem Aufmaß ein Angebot?',
    lead:
      'Erzählen Sie mir in dreißig Minuten, kostenlos, wie bei Ihnen heute Angebote, Berichte und Belege ' +
      'entstehen. Danach wissen Sie, ob der Büro-Assistent Ihnen dabei Arbeit abnimmt.',
  },
};
