import type { ScreensBlockText } from './screens.en';

/**
 * Block "So sieht das bei Ihnen aus" of the knowledge assistant page: a late morning
 * at Haustechnik Muster, the invented plumbing and heating business of the hero demo.
 * An employee asks on the phone, the answer names its source, and the window shows that
 * source in the document. Every name, document and number is invented.
 */

/** Where an answer comes from, or that it comes from nowhere. */
export interface ScreensKnowledgeSource {
  /** "document": the answer names a file and a page. "forwarded": nothing was found, the office got the question. */
  readonly kind: 'document' | 'forwarded';
  readonly label: string;
}

/** One message in the chat of the knowledge app. */
export interface ScreensKnowledgeMessage {
  readonly from: 'employee' | 'assistant';
  readonly text: string;
  /** Under an answer: the line with its source, or with the note that the question went on. */
  readonly source?: ScreensKnowledgeSource;
}

/** The phone: the internal app of the business, late in the morning. */
export interface ScreensKnowledgePhone {
  /** Clock in the status bar. */
  readonly time: string;
  readonly title: string;
  readonly subtitle: string;
  /** Day line above the first message. */
  readonly day: string;
  readonly messages: readonly ScreensKnowledgeMessage[];
  /** Placeholder of the input field. */
  readonly placeholder: string;
}

/** A small table on the page: the head and the rows, each cell one string. */
export interface ScreensKnowledgeTable {
  readonly head: readonly string[];
  readonly rows: readonly (readonly string[])[];
}

/** The page of the document on paper. Its number is the `current` entry of the contents. */
export interface ScreensKnowledgePage {
  /** Running head, left and right. */
  readonly runTitle: string;
  readonly runDate: string;
  /** Title of the chapter without its number: the number is the current contents entry. */
  readonly heading: string;
  readonly intro: string;
  /** Says that the answer quotes the passage below; ends with the time of the answer. */
  readonly cite: string;
  /** The highlighted passage the answer comes from. */
  readonly passage: string;
  readonly table: ScreensKnowledgeTable;
  readonly closing: string;
  /** Foot of the page: "Page 4". */
  readonly foot: string;
}

/** The window: the document with its contents and the page of the answer. */
export interface ScreensKnowledgeWindow {
  /** File name in the title bar: the business's own file, the same in every language. */
  readonly title: string;
  /** Right of the title: "Page 4 of 7". */
  readonly time: string;
  readonly contentsHeading: string;
  readonly contents: readonly string[];
  /** Number (from 1) of the contents entry that is open. */
  readonly current: number;
  readonly page: ScreensKnowledgePage;
}

export interface ScreensKnowledgeText extends ScreensBlockText {
  readonly phone: ScreensKnowledgePhone;
  readonly window: ScreensKnowledgeWindow;
}

export const screensKnowledgeEn: ScreensKnowledgeText = {
  heading: 'Answers from your own documents, with the source',
  lead:
    'A late morning at an example business. Someone from the team asks on the phone instead of calling the boss. ' +
    'An AI answers from the business’s own documents and shows where the answer is written. If something is not in them, ' +
    'it says so.',
  phoneLabel:
    'Example picture, a phone: an employee of Haustechnik Muster asks how long the screed is heated, and the answer names ' +
    'document and page. For a second question with nothing on file, the assistant says so and passes it on to the office.',
  windowLabel:
    'Example picture, the computer: the work instruction on underfloor heating is open at page 4, with the contents on the ' +
    'left. The passage the answer comes from is highlighted, with a small table below it.',
  phone: {
    time: '11:05',
    title: 'Knowledge, Haustechnik Muster',
    subtitle: 'AI, answers from approved documents',
    day: 'Today, 11:04',
    messages: [
      { from: 'employee', text: 'How long do we heat up the screed for underfloor heating?' },
      {
        from: 'assistant',
        text:
          'According to the work instruction: 3 days at 25 °C flow temperature, then 4 days at the highest design ' +
          'temperature. Then fill in log FBH-4 and have the customer sign it.',
        source: { kind: 'document', label: 'Underfloor heating work instruction, p. 4' },
      },
      { from: 'employee', text: 'And what do we charge for servicing a heat pump?' },
      {
        from: 'assistant',
        text:
          'I find nothing on that in the approved documents. No price list for heat pumps is on file. ' +
          'I am passing the question on to the office.',
        source: { kind: 'forwarded', label: 'Question passed on to the office' },
      },
    ],
    placeholder: 'Ask a question',
  },
  window: {
    title: 'Arbeitsanweisung_Fussbodenheizung.pdf',
    time: 'Page 4 of 7',
    contentsHeading: 'Contents',
    contents: ['Scope', 'Installation', 'Pressure test', 'Function heating', 'Floor-ready heating', 'Handover'],
    current: 4,
    page: {
      runTitle: 'Haustechnik Muster GmbH, work instruction UFH',
      runDate: 'As of 03/2026',
      heading: 'Function heating',
      intro:
        'Function heating checks that the underfloor heating warms evenly and that all heating circuits work. ' +
        'It does not replace floor-ready heating.',
      cite: 'quoted in the answer, 11:05',
      passage:
        'Heat up cement screed after 21 days at the earliest. 3 days at 25 °C flow temperature, ' +
        'then 4 days at the highest design temperature.',
      table: {
        head: ['Stage', 'Days', 'Flow'],
        rows: [
          ['1', '1 to 3', '25 °C'],
          ['2', '4 to 7', 'highest design temperature'],
        ],
      },
      closing: 'Fill in log FBH-4 completely, have the customer sign it and file a copy with the job.',
      foot: 'Page 4',
    },
  },
  captions: [
    {
      title: 'Asked on the phone',
      text: 'Whoever is out on a job asks the way they would ask the boss. The answer comes right away.',
    },
    {
      title: 'Only from your documents',
      text:
        'The assistant reads what you have approved, here the work instruction on underfloor heating. ' +
        'If something is missing, it says so and passes the question on to the office.',
    },
    {
      title: 'With a source to read',
      text: 'An answer from your documents names document and page. One click shows the passage it comes from.',
    },
  ],
};
