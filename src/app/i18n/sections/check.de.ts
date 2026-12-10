import type { CheckText } from './check.en';

export const checkDe: CheckText = {
  frame: {
    brand: 'softlyx',
    // The prototype says "live". As long as the console plays a fixed example, the chip says so.
    live: 'beispiel',
    title: 'Ein Assistent in einer Minute, am Beispiel gezeigt',
    intro:
      'Ein kurzes Beispiel zeigt, worauf Softlyx bei einer Website achtet: wie schnell sie lädt, wie gut ' +
      'Google sie findet und wo Anfragen verloren gehen. Am Ende wartet ein kleiner Assistent, den Sie ausprobieren können.',
    label: 'Ihre Webadresse',
    placeholder: 'www.ihr-betrieb.de',
    submit: 'Beispiel ansehen',
    hint: 'Keine Website zur Hand? Das Beispiel läuft auch ohne Adresse.',
    invalid:
      'Diese Eingabe enthält Zeichen, die hier nicht funktionieren. Bitte geben Sie eine Webadresse oder einen kurzen Satz ein.',
    previewLabel: 'So läuft das Beispiel ab',
    railLabel: 'Fortschritt des Beispiels',
    runningHeading: 'Das Beispiel läuft',
    steps: {
      read: 'Lesen',
      measure: 'Messen',
      findings: 'Auffälligkeiten',
      assistant: 'Assistent',
    },
    stepDone: 'erledigt',
    status: {
      idle: 'bereit',
      starting: 'Beispiel startet',
      step: (position, total, name) => `Schritt ${position} von ${total}: ${name}`,
      done: 'fertig',
    },
    skip: 'Überspringen',
    badge: 'Beispiel',
    resultHeading: 'So könnte Ihr Ergebnis aussehen',
    note: 'Dies ist ein Beispiel mit festen Werten. Was Sie eingeben, wird nicht abgerufen und bleibt in Ihrem Browser.',
    restart: 'Neu starten',
  },
  stage: {
    log: {
      read: site => `lese ${site}`,
      pages: '12 Seiten gelesen',
      services: 'Leistungen: Bad, Heizung, Notdienst',
      area: 'Einzugsgebiet: Siegburg, Troisdorf, Hennef',
      measure: 'messe Tempo und Auffindbarkeit',
      values: scores => `Handy ${scores.mobile}, Rechner ${scores.desktop}, Google ${scores.google}`,
      findings: 'suche, wo Anfragen verloren gehen',
      found: '4 Stellen gefunden',
      // The prototype says "Ihren Assistenten": the example sets up no assistant for the visitor.
      assistant: 'richte den Assistenten ein',
      ready: 'bereit',
    },
    servicesLabel: 'Leistungen',
    areaLabel: 'Einzugsgebiet',
    services: ['Bad', 'Heizung', 'Notdienst'],
    area: ['Siegburg', 'Troisdorf', 'Hennef'],
    gauges: {
      mobile: 'Tempo auf dem Handy',
      desktop: 'Tempo am Rechner',
      google: 'Auffindbarkeit bei Google',
    },
    verdicts: { good: 'gut', fair: 'ausbaufähig', weak: 'schwach' },
    findings: ['Tempo', 'Google', 'Anfragen', 'Erreichbarkeit'],
    assistantBusy: 'Assistent wird eingerichtet',
    assistantReady: 'Assistent ist bereit',
  },
};
