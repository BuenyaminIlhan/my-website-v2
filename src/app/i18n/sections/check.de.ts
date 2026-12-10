import type { CheckText } from './check.en';

export const checkDe: CheckText = {
  frame: {
    brand: 'softlyx',
    live: 'live',
    title: 'Ihr eigener Assistent in einer Minute',
    intro:
      'Ein kurzes Beispiel zeigt, worauf Softlyx bei einer Website achtet: wie schnell sie lädt, wie gut ' +
      'Google sie findet und wo Anfragen verloren gehen. Am Ende wartet ein kleiner Assistent, den Sie ausprobieren können.',
    label: 'Ihre Webadresse',
    placeholder: 'www.ihr-betrieb.de',
    submit: 'Beispiel ansehen',
    hint: 'Keine Website zur Hand? Schreiben Sie stattdessen in einem Satz, was Ihr Betrieb macht.',
    invalid:
      'Diese Eingabe enthält Zeichen, die hier nicht funktionieren. Bitte geben Sie eine Webadresse oder einen kurzen Satz ein.',
    previewLabel: 'So läuft das Beispiel ab',
    railLabel: 'Fortschritt des Beispiels',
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
};
