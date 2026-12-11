import type { ScreensBlockText } from './screens.en';

/**
 * Block "So sieht das bei Ihnen aus" of the enquiry assistant page: an evening and a
 * morning at Haustechnik Muster. It is the same invented plumbing and heating business
 * as in the hero demo, which gives it no name. The inbox shows the morning of the hero's
 * enquiry scene, so Ms Wolters (case A-0312 there) is in the list too, marked as there
 * because her house number is missing. Every name and number is invented.
 */

/** One message in the chat on the business's website. */
export interface ScreensChatLine {
  readonly from: 'customer' | 'assistant';
  readonly text: string;
  /** A file chip under the words, e.g. "3 photos". */
  readonly attachment?: string;
}

/** The phone: the business's own website with its chat, in the evening. */
export interface ScreensEnquiryPhone {
  /** Clock in the status bar. */
  readonly time: string;
  readonly site: string;
  readonly tagline: string;
  readonly chatTitle: string;
  readonly chatSubtitle: string;
  /** Says that an AI answers and that a person follows up. */
  readonly notice: string;
  /** Day line above the first message. */
  readonly day: string;
  readonly messages: readonly ScreensChatLine[];
  /** Placeholder of the input field. */
  readonly placeholder: string;
}

/** One enquiry in the morning's list. */
export interface ScreensInboxItem {
  readonly name: string;
  readonly time: string;
  readonly subject: string;
  /** Channel and facts, as small chips. */
  readonly chips: readonly string[];
  /** "complete": every detail is there; "check": one detail is still missing, the label says so. */
  readonly state: { readonly kind: 'complete' | 'check'; readonly label: string };
  /** The item open on the right. Exactly one item carries it. */
  readonly open?: true;
}

/** One line of the open enquiry. `file` shows the value as a file chip. */
export interface ScreensCaseRow {
  readonly label: string;
  readonly value: string;
  readonly file?: true;
}

/** The open enquiry: what it is, every detail, the prepared reply. */
export interface ScreensCase {
  readonly heading: string;
  /** Case number, name, channel, day and time: name and time match the open list item. */
  readonly line: string;
  readonly rows: readonly ScreensCaseRow[];
  readonly draftLabel: string;
  readonly draft: string;
  readonly edit: string;
  readonly send: string;
  /** Under the reply: the assistant named no price. */
  readonly hint: string;
}

/** The window: the office's list of enquiries the next morning. */
export interface ScreensEnquiryWindow {
  readonly title: string;
  /** Shown after the title where the window is wide enough. */
  readonly context: string;
  readonly time: string;
  readonly listHeading: string;
  /** "3 new": the number must equal the number of items. */
  readonly count: string;
  readonly items: readonly ScreensInboxItem[];
  readonly case: ScreensCase;
}

export interface ScreensEnquiryText extends ScreensBlockText {
  readonly phone: ScreensEnquiryPhone;
  readonly window: ScreensEnquiryWindow;
}

export const screensEnquiryEn: ScreensEnquiryText = {
  lead:
    'An evening and a morning at an example business. First a customer writes on the website of ' +
    'Haustechnik Muster. Then you see what is waiting in the office the next morning.',
  phoneLabel:
    'Example picture, a phone: in the evening a customer asks in the chat on the website of Haustechnik Muster ' +
    'about a new bathroom. The assistant asks for the place, size, photos and timeframe and says when the business will reply.',
  windowLabel:
    'Example picture, the office computer the next morning: three new enquiries in a list, one of them marked “please check”. The Hoffmann family’s ' +
    'enquiry is open with every detail and a prepared reply that has not been sent.',
  phone: {
    time: '21:52',
    site: 'Haustechnik Muster',
    tagline: 'Baths, heating, emergencies',
    chatTitle: 'Questions for Haustechnik Muster',
    chatSubtitle: 'Digital assistant, answers right away',
    notice: 'An AI answers here. A person from the business will get back to you afterwards.',
    day: 'Today, 21:48',
    messages: [
      { from: 'customer', text: 'Good evening, we would like a new bathroom. The bath out, a shower instead. Do you do that kind of work?' },
      {
        from: 'assistant',
        text: 'Yes, gladly. So that Mr Muster can make you a suitable quote: where is the bathroom, roughly how big is it, and do you have photos?',
      },
      { from: 'customer', text: 'In Lohmar, Birkenweg 4, about 7 m². Photos attached.', attachment: '3 photos' },
      { from: 'assistant', text: 'Thank you! By when should it be finished, and what is the best way to reach you?' },
      { from: 'customer', text: 'By the spring. By email, or by phone from 5 pm.' },
      { from: 'assistant', text: 'All noted. Mr Muster will get back to you by midday tomorrow.' },
    ],
    placeholder: 'Write a message',
  },
  window: {
    title: 'Enquiries',
    context: 'Haustechnik Muster',
    time: 'Wed 9 Dec, 07:30',
    listHeading: 'Came in overnight',
    count: '3 new',
    items: [
      {
        name: 'Ms Wolters',
        time: 'Tue 21:47',
        subject: 'Kitchen tap dripping, Siegburg',
        chips: ['Website', '1 photo'],
        state: { kind: 'check', label: 'please check' },
      },
      {
        name: 'Hoffmann family',
        time: 'Tue 21:52',
        subject: 'New bathroom, shower instead of bath, Lohmar',
        chips: ['Website', '3 photos'],
        state: { kind: 'complete', label: 'complete' },
        open: true,
      },
      {
        name: 'Ms Kessler',
        time: 'Wed 06:41',
        subject: 'Gas boiler service, Troisdorf',
        chips: ['WhatsApp', 'Week 51'],
        state: { kind: 'complete', label: 'complete' },
      },
    ],
    case: {
      heading: 'New bathroom, shower instead of bath',
      line: 'Case A-0313 from the Hoffmann family, website, Tue 8 Dec, 21:52',
      rows: [
        { label: 'Place', value: 'Lohmar, Birkenweg 4' },
        { label: 'Size', value: 'about 7 m², as given by the customers' },
        { label: 'Photos', value: '3 photos', file: true },
        { label: 'Timeframe', value: 'by spring 2027' },
        { label: 'Reachable', value: 'by email, by phone from 5 pm' },
      ],
      draftLabel: 'Reply, prepared',
      draft:
        'Dear Hoffmann family, thank you for your enquiry and the photos. I would be glad to look at the bathroom ' +
        'on site. Would Thursday or Friday from 5 pm suit you?',
      edit: 'Edit',
      send: 'Send',
      hint: 'The assistant has not named a price. That stays with you.',
    },
  },
  captions: [
    {
      title: 'In the evening on your website',
      text: 'A customer writes just before ten. The assistant answers right away and asks for the place, size, photos and timeframe.',
    },
    {
      title: 'In the morning in your list',
      text: 'Three enquiries came in overnight, from the website and on WhatsApp. If a detail is still missing, the enquiry is marked.',
    },
    {
      title: 'You send it',
      text: 'The reply is prepared. You change what you want to change and send it yourself. The assistant names no prices.',
    },
  ],
};
