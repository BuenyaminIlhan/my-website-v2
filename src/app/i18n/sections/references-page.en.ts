import type { ReferencesPageText } from '../../references-page/references-page';

export const referencesPageEn: ReferencesPageText = {
  name: 'Projects',
  metaTitle: 'Projects: Zephir and HausVio | Softlyx',
  metaDescription:
    'Two projects in daily use: a quoting app for a bathroom renovation firm and software for property managers.',
  head: {
    eyebrow: 'Projects',
    title: 'Software that is in daily use',
    lead:
      'Two projects that run every day: a quoting app for a bathroom renovation firm and software for property ' +
      'managers. Here is what they are for and what I built.',
  },
  actions: {
    primary: 'Book a call',
    secondary: 'Message me on WhatsApp',
    whatsappMessage: 'Hello, I have seen your projects and would like to talk to you.',
  },
  projects: {
    eyebrowNumber: '01',
    eyebrow: 'Projects',
    heading: 'What I have built',
    lead: 'Both are in real use, not in a demo. The pictures show the screens on a laptop, a tablet and a phone.',
    items: [
      {
        id: 'zephir',
        name: 'Zephir',
        kind: 'Quoting app for a bathroom renovation firm',
        facts: [
          { label: 'What it is', text: 'An app for writing quotes right at the customer\'s home.' },
          { label: 'Who it is for', text: 'A bathroom renovation firm. I developed it as a customer project.' },
          {
            label: 'What it solves',
            text:
              'The quote is written on site, backed up with photos and signed digitally on the spot. One visit is ' +
              'enough, from taking the measurements to the signature.',
          },
          {
            label: 'What I built',
            text: 'The whole app. It runs on desktop, tablet and phone, and it is in use every day.',
          },
        ],
        note: 'The names and figures in the pictures are made up.',
        alt: {
          laptop: 'The Zephir home screen on a laptop: revenue, customer numbers and an overview of jobs by status.',
          tablet:
            'Zephir on a tablet: the screen for writing a quote, with items, photos and two fields for the ' +
            'signatures of the customer and the firm.',
          phone: 'The Zephir home screen on a phone.',
        },
      },
      {
        id: 'hausvio',
        name: 'HausVio',
        kind: 'Software for property managers',
        facts: [
          { label: 'What it is', text: 'A complete piece of software for property management, live and in use.' },
          { label: 'Who it is for', text: 'For managing blocks of flats on behalf of their owners.' },
          {
            label: 'What it solves',
            text:
              'The annual statement is made at the push of a button. Income and expenses are managed, and costs ' +
              'are shared out by allocation keys.',
          },
          {
            label: 'What I built',
            text:
              'All of it, from concept and design through development to hosting and operation. It runs on ' +
              'desktop, tablet and phone.',
          },
        ],
        note: 'The pictures show sample data.',
        alt: {
          laptop:
            'The HausVio home page on a laptop: on the left the menu with houses, flats, income, expenses and annual ' +
            'statement, on the right key figures and shortcuts.',
          tablet: 'The HausVio home page on a tablet, with key figures and shortcuts.',
          phone: 'The HausVio home page on a phone, with key figures and shortcuts.',
        },
      },
    ],
  },
  reviews: {
    eyebrow: 'Google reviews',
    heading: 'Reviews',
    lead: 'Honest feedback matters more to me than a pretty score. Write how working together really went.',
    empty: 'No reviews yet. Be the first to write one.',
    cta: 'Review on Google',
  },
  contact: {
    eyebrowNumber: '02',
    eyebrow: 'Contact',
    heading: 'What should be running in your business?',
    lead:
      'Tell me in thirty minutes, free of charge, where things get stuck. Afterwards you will know whether and ' +
      'how I can help.',
  },
};
