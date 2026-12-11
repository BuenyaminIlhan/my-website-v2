import type { ScreensKnowledgeText } from './screens-knowledge.en';

/**
 * Block „So sieht das bei Ihnen aus“ der Seite Wissens-Assistent: ein Vormittag bei
 * Haustechnik Muster, demselben erfundenen Betrieb für Sanitär und Heizung wie im Kopfbereich.
 * Ein Mitarbeiter fragt am Handy, die Antwort nennt ihre Quelle, das Fenster zeigt diese
 * Quelle im Dokument. Alle Namen, Dokumente und Zahlen sind erfunden.
 */
export const screensKnowledgeDe: ScreensKnowledgeText = {
  heading: 'Antworten aus Ihren Unterlagen, mit Quelle',
  lead:
    'Ein Vormittag bei einem Beispielbetrieb. Jemand aus dem Team fragt am Handy, statt den Chef anzurufen. ' +
    'Eine KI antwortet aus den Unterlagen des Betriebs und zeigt, wo die Antwort steht. Steht etwas nicht drin, ' +
    'sagt sie das.',
  phoneLabel:
    'Beispielbild, ein Handy: Ein Mitarbeiter von Haustechnik Muster fragt, wie lange der Estrich aufgeheizt wird, und die ' +
    'Antwort nennt Dokument und Seite. Bei einer zweiten Frage, zu der nichts hinterlegt ist, sagt der Assistent das und gibt sie ans Büro weiter.',
  windowLabel:
    'Beispielbild, der Rechner: Die Arbeitsanweisung zur Fußbodenheizung ist auf Seite 4 geöffnet, links das Inhaltsverzeichnis. ' +
    'Die Stelle, aus der die Antwort stammt, ist markiert, darunter steht eine kleine Tabelle.',
  phone: {
    time: '11:05',
    title: 'Wissen, Haustechnik Muster',
    subtitle: 'KI, antwortet aus freigegebenen Unterlagen',
    day: 'Heute, 11:04',
    messages: [
      { from: 'employee', text: 'Wie lange heizen wir den Estrich bei Fußbodenheizung auf?' },
      {
        from: 'assistant',
        text:
          'Laut Arbeitsanweisung: 3 Tage mit 25 °C Vorlauf, danach 4 Tage mit der höchsten Auslegungstemperatur. ' +
          'Danach das Protokoll FBH-4 ausfüllen und vom Kunden unterschreiben lassen.',
        source: { kind: 'document', label: 'Arbeitsanweisung Fußbodenheizung, S. 4' },
      },
      { from: 'employee', text: 'Und was nehmen wir für die Wartung einer Wärmepumpe?' },
      {
        from: 'assistant',
        text:
          'Dazu finde ich nichts in den freigegebenen Unterlagen. Eine Preisliste für Wärmepumpen ist nicht hinterlegt. ' +
          'Ich gebe die Frage ans Büro weiter.',
        source: { kind: 'forwarded', label: 'Frage ans Büro weitergegeben' },
      },
    ],
    placeholder: 'Frage stellen',
  },
  window: {
    title: 'Arbeitsanweisung_Fussbodenheizung.pdf',
    time: 'Seite 4 von 7',
    contentsHeading: 'Inhalt',
    contents: ['Geltungsbereich', 'Verlegung', 'Druckprobe', 'Funktionsheizen', 'Belegreifheizen', 'Übergabe'],
    current: 4,
    page: {
      runTitle: 'Haustechnik Muster GmbH, Arbeitsanweisung FBH',
      runDate: 'Stand 03/2026',
      heading: 'Funktionsheizen',
      intro:
        'Das Funktionsheizen prüft, ob die Fußbodenheizung gleichmäßig warm wird und alle Heizkreise arbeiten. ' +
        'Es ersetzt nicht das Belegreifheizen.',
      cite: 'zitiert in der Antwort, 11:05',
      passage:
        'Zement-Estrich frühestens nach 21 Tagen aufheizen. 3 Tage mit 25 °C Vorlauftemperatur, ' +
        'danach 4 Tage mit der höchsten Auslegungstemperatur.',
      table: {
        head: ['Stufe', 'Tage', 'Vorlauf'],
        rows: [
          ['1', '1 bis 3', '25 °C'],
          ['2', '4 bis 7', 'höchste Auslegungs\u00adtemperatur'], // \u00ad is a soft hyphen: the cell may break there on a narrow screen
        ],
      },
      closing: 'Protokoll FBH-4 vollständig ausfüllen, vom Kunden unterschreiben lassen und eine Kopie im Auftrag ablegen.',
      foot: 'Seite 4',
    },
  },
  captions: [
    {
      title: 'Gefragt wird am Handy',
      text: 'Wer unterwegs ist, stellt die Frage so, wie er sie dem Chef stellen würde. Die Antwort kommt sofort.',
    },
    {
      title: 'Nur aus Ihren Unterlagen',
      text:
        'Der Assistent liest, was Sie freigegeben haben, hier die Arbeitsanweisung zur Fußbodenheizung. ' +
        'Fehlt etwas, sagt er das und gibt die Frage ans Büro weiter.',
    },
    {
      title: 'Mit Quelle zum Nachlesen',
      text: 'Eine Antwort aus Ihren Unterlagen nennt Dokument und Seite. Ein Klick zeigt die Stelle, aus der sie stammt.',
    },
  ],
};
