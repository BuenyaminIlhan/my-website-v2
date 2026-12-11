import type { ScreensEnquiryText } from './screens-enquiry.en';

/**
 * Block „So sieht das bei Ihnen aus“ der Seite Anfrage-Assistent: ein Abend und ein Morgen
 * bei Haustechnik Muster. Es ist derselbe erfundene Betrieb für Sanitär und Heizung wie
 * im Kopfbereich, der dort keinen Namen trägt. Die Liste zeigt den Morgen der Anfrage aus
 * dem Kopfbereich, daher steht Frau Wolters (dort Vorgang A-0312) mit darin, markiert
 * wie dort, weil ihre Hausnummer fehlt. Alle Namen und Zahlen sind erfunden.
 */
export const screensEnquiryDe: ScreensEnquiryText = {
  lead:
    'Ein Abend und ein Morgen bei einem Beispielbetrieb. Erst schreibt ein Kunde auf der Website von ' +
    'Haustechnik Muster. Dann sehen Sie, was am nächsten Morgen im Büro liegt.',
  phoneLabel:
    'Beispielbild, ein Handy: Abends fragt ein Kunde im Chat auf der Website von Haustechnik Muster nach einem neuen Bad. ' +
    'Der Assistent fragt nach Ort, Größe, Fotos und Zeitraum und sagt, wann sich der Betrieb meldet.',
  windowLabel:
    'Beispielbild, der Rechner im Büro am nächsten Morgen: drei neue Anfragen in einer Liste, eine davon mit dem Hinweis „bitte prüfen“. Geöffnet ist die Anfrage ' +
    'von Familie Hoffmann mit allen Angaben und einer vorbereiteten Antwort, die noch nicht gesendet ist.',
  phone: {
    time: '21:52',
    site: 'Haustechnik Muster',
    tagline: 'Bad, Heizung, Notdienst',
    chatTitle: 'Fragen an Haustechnik Muster',
    chatSubtitle: 'Digitaler Assistent, antwortet sofort',
    notice: 'Hier antwortet eine KI. Ein Mensch aus dem Betrieb meldet sich danach bei Ihnen.',
    day: 'Heute, 21:48',
    messages: [
      { from: 'customer', text: 'Guten Abend, wir möchten unser Bad erneuern. Wanne raus, lieber eine Dusche. Machen Sie so etwas?' },
      {
        from: 'assistant',
        text: 'Ja, gern. Damit Herr Muster Ihnen ein passendes Angebot machen kann: Wo ist das Bad, wie groß ist es ungefähr, und haben Sie Fotos?',
      },
      { from: 'customer', text: 'In Lohmar, Birkenweg 4, etwa 7 m². Fotos anbei.', attachment: '3 Fotos' },
      { from: 'assistant', text: 'Danke! Bis wann soll es fertig sein, und wie erreicht man Sie am besten?' },
      { from: 'customer', text: 'Bis zum Frühjahr. Per Mail oder ab 17 Uhr am Telefon.' },
      { from: 'assistant', text: 'Alles notiert. Herr Muster meldet sich bis morgen Mittag bei Ihnen.' },
    ],
    placeholder: 'Nachricht schreiben',
  },
  window: {
    title: 'Anfragen',
    context: 'Haustechnik Muster',
    time: 'Mi 09.12., 07:30',
    listHeading: 'Über Nacht eingegangen',
    count: '3 neu',
    items: [
      {
        name: 'Frau Wolters',
        time: 'Di 21:47',
        subject: 'Küchenarmatur tropft, Siegburg',
        chips: ['Website', '1 Foto'],
        state: { kind: 'check', label: 'bitte prüfen' },
      },
      {
        name: 'Familie Hoffmann',
        time: 'Di 21:52',
        subject: 'Bad erneuern, Wanne gegen Dusche, Lohmar',
        chips: ['Website', '3 Fotos'],
        state: { kind: 'complete', label: 'vollständig' },
        open: true,
      },
      {
        name: 'Frau Kessler',
        time: 'Mi 06:41',
        subject: 'Wartung Gastherme, Troisdorf',
        chips: ['WhatsApp', 'KW 51'],
        state: { kind: 'complete', label: 'vollständig' },
      },
    ],
    case: {
      heading: 'Bad erneuern, Wanne gegen Dusche',
      line: 'Vorgang A-0313 von Familie Hoffmann, Website, Di 08.12., 21:52',
      rows: [
        { label: 'Ort', value: 'Lohmar, Birkenweg 4' },
        { label: 'Größe', value: 'etwa 7 m², Angabe der Kunden' },
        { label: 'Fotos', value: '3 Fotos', file: true },
        { label: 'Zeitraum', value: 'bis Frühjahr 2027' },
        { label: 'Erreichbar', value: 'per Mail, ab 17 Uhr am Telefon' },
      ],
      draftLabel: 'Antwort, vorbereitet',
      draft:
        'Guten Tag Familie Hoffmann, danke für Ihre Anfrage und die Fotos. Gern sehe ich mir das Bad vor Ort an. ' +
        'Passt Ihnen Donnerstag oder Freitag ab 17 Uhr?',
      edit: 'Bearbeiten',
      send: 'Senden',
      hint: 'Einen Preis hat der Assistent nicht genannt. Das bleibt bei Ihnen.',
    },
  },
  captions: [
    {
      title: 'Abends auf Ihrer Website',
      text: 'Ein Kunde schreibt um kurz vor zehn. Der Assistent antwortet sofort und fragt nach Ort, Größe, Fotos und Zeitraum.',
    },
    {
      title: 'Morgens in Ihrer Liste',
      text: 'Drei Anfragen sind über Nacht gekommen, von der Website und über WhatsApp. Fehlt noch eine Angabe, ist die Anfrage markiert.',
    },
    {
      title: 'Sie schicken ab',
      text: 'Die Antwort ist vorbereitet. Sie ändern, was Sie ändern wollen, und senden selbst. Preise nennt der Assistent nicht.',
    },
  ],
};
