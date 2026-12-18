import type { FirstStepsText } from './first-steps.en';

export const firstStepsDe: FirstStepsText = {
  eyebrowNumber: '04',
  eyebrow: 'Der Weg',
  heading: 'So fangen wir an',
  firstCallBody:
    'Sie erzählen mir, was Sie und Ihr Team am meisten Zeit kostet. Ich sage Ihnen ehrlich, ob Software dabei ' +
    'helfen kann und womit wir anfangen würden.',
  steps: [
    {
      number: '01',
      title: 'Ein Tag bei Ihnen',
      sub: 'Der Digital-Check',
      body:
        'Meistens treffen wir uns per Live-Meeting, auf Wunsch auch in Ihrem Betrieb. Ich schaue zu und frage ' +
        'nach. Danach haben Sie schriftlich, wo Zeit verloren ' +
        'geht, was sich lohnt und was es kostet.',
      link: { page: 'digital-check', label: 'Mehr zum Digital-Check' },
    },
    {
      number: '02',
      title: 'Eine Sache, ein Festpreis',
      sub: 'Meistens zwei bis vier Wochen',
      body:
        'Wir beginnen mit dem Ablauf, der Sie am meisten Zeit kostet. Sie bekommen einen festen Preis und einen ' +
        'festen Termin. Was nicht dazugehört, steht genauso klar im Angebot.',
    },
    {
      number: '03',
      title: 'Es läuft, und ich bleibe dran',
      sub: 'Betrieb und Pflege, monatlich',
      body:
        'Nach dem Start kümmere ich mich um Betrieb, Updates und Verbesserungen. Einmal im Quartal sehen Sie in ' +
        'Zahlen, was es Ihnen gebracht hat.',
    },
  ],
};
