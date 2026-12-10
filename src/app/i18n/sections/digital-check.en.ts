import type { DigitalCheckText } from '../../digital-check-page/digital-check-page';
import { firstStepsEn } from './first-steps.en';

export const digitalCheckEn: DigitalCheckText = {
  name: 'Digital check',
  metaTitle: 'Digital check for your business | Softlyx',
  metaDescription:
    'One day at your business: I look at where information and time get lost, and you get it in writing. For ' +
    'businesses in Siegburg, Cologne and Bonn.',
  head: {
    eyebrow: 'Digital check',
    title: 'One day at your business, and you know where to start',
    lead:
      'Things keep going missing: a call-back, a note, an appointment. And nobody quite knows where to start. In ' +
      'the digital check I spend a day looking at how information moves around your business. Afterwards you have ' +
      'it in writing: where things get stuck, what it costs you and what is worth doing first.',
  },
  actions: {
    primary: 'Book a call',
    secondary: 'Message me on WhatsApp',
    whatsappMessage: 'Hello, I am interested in the digital check and would like to talk to you about it.',
  },
  audience: {
    eyebrowNumber: '01',
    eyebrow: 'Who it is for',
    heading: 'For businesses where things keep going missing',
    lead:
      'The digital check is for owner-run businesses with roughly 5 to 50 staff in Siegburg, Cologne, Bonn and ' +
      'the Rhein-Sieg district. My focus is the trades and construction. Logistics and service businesses are ' +
      'just as welcome.',
    items: [
      {
        title: 'Enquiries arrive from every direction',
        body:
          'By phone, by email, on WhatsApp and through the website form. Someone sorts them by hand, whenever they ' +
          'get a moment.',
      },
      {
        title: 'Important things live on scraps of paper',
        body:
          'Or in a chat thread, a spreadsheet or one person’s head. Anyone looking for something has to ask ' +
          'around first.',
      },
      {
        title: 'Every question ends up with you',
        body:
          'You are the bottleneck, because only you know where everything is. Quotes get written in the evening ' +
          'because there is no time during the day.',
      },
      {
        title: 'You do not know where to start',
        body:
          'You have known for a while that a lot could run better. What is missing is a clear view of what comes ' +
          'first and what is really worth it.',
      },
    ],
  },
  day: {
    eyebrowNumber: '02',
    eyebrow: 'The day',
    heading: 'How the day goes',
    lead:
      'As a rule I come to your business. If it suits you better, we do the day remotely. I look at how ' +
      'information moves around your business today: enquiries, jobs, appointments and materials. On paper, over ' +
      'the phone, on WhatsApp and in Excel.',
    items: [
      {
        number: '01',
        title: 'You tell me',
        sub: 'To begin with',
        body:
          'What does an ordinary day look like for you? Where do things get stuck, and what wears you and your ' +
          'team down the most? That is where we start.',
      },
      {
        number: '02',
        title: 'I watch',
        sub: 'On a normal working day',
        body:
          'I follow an enquiry until it turns into a job: from the phone call to the quote, the appointment and ' +
          'the materials. Your business carries on as usual.',
      },
      {
        number: '03',
        title: 'I ask',
        sub: 'With your team',
        body:
          'Where do people hunt for things, write the same thing down twice or chase others by phone, and how ' +
          'long does each of those take? Together we estimate how many hours that adds up to each week.',
      },
      {
        number: '04',
        title: 'I write it up',
        sub: 'Your results',
        body: 'I write up everything I have seen and heard as your results: short, clear and free of jargon.',
      },
    ],
  },
  result: {
    eyebrowNumber: '03',
    eyebrow: 'The results',
    heading: 'What you have in writing at the end',
    lead:
      'Two to three pages in plain language. Not a report that ends up in a drawer, but something to base your ' +
      'next decision on.',
    items: [
      {
        title: 'Where things get stuck',
        body: 'The points in your business where information gets lost and time slips away.',
      },
      {
        title: 'What it costs you today',
        body: 'How many hours it takes up today. So you can see in black and white what is really at stake.',
      },
      {
        title: 'Three recommendations with a price range',
        body: 'Three things that would make a real difference for you, each with the range its price will fall in.',
      },
      {
        title: 'What is worth doing first',
        body:
          'Which of the three I would tackle first in your place, and why. If a first step makes sense, you get a ' +
          'quote for it, for a fixed price.',
      },
    ],
    note: 'The results are yours to keep, even if you do not hire me for anything afterwards.',
  },
  path: {
    eyebrowNumber: '04',
    eyebrow: 'Step by step',
    heading: 'From our first conversation to everyday running',
    lead:
      'It starts with a free conversation, and the digital check is the second step. Every step after it is a ' +
      'decision of its own, and you make it with the results in front of you.',
    items: [
      {
        number: '01',
        title: 'First, a conversation',
        sub: 'Thirty minutes, free of charge',
        body:
          'You tell me where things get stuck, and I tell you honestly whether a digital check is worth it for you.',
      },
      {
        number: '02',
        title: 'The digital check',
        sub: 'One day at your business',
        body:
          'I look at how things run in your business. You get the results in writing and, where it makes sense, ' +
          'a quote for the first step.',
      },
      // Then the way the home page tells it after the digital check, numbered on from here.
      ...firstStepsEn.steps.slice(1).map((step, i) => ({ ...step, number: `0${i + 3}` })),
    ],
  },
  questions: {
    eyebrowNumber: '05',
    eyebrow: 'Questions',
    heading: 'Questions about the digital check',
    items: [
      {
        question: 'How much does the digital check cost?',
        answer:
          'The digital check is a paid service. I will tell you the fixed fee on our call, before you commit to ' +
          'anything.',
      },
      {
        question: 'Do I have to hire you for anything afterwards?',
        answer:
          'No. The results are yours, even if you do not hire me for anything afterwards. What you do with them is ' +
          'up to you.',
      },
      {
        question: 'Do you come to us, or can it be done remotely?',
        answer:
          'As a rule I come to your business. If it suits you better, we do the day remotely. We agree on that ' +
          'on our call beforehand.',
      },
      {
        question: 'Do I have to keep the whole day free?',
        answer:
          'No. Your business carries on as normal, and that everyday running is exactly what I want to see. Now ' +
          'and then I will need you and your team for a few questions.',
      },
      {
        question: 'My business is not in the trades. Is it still a good fit?',
        answer:
          'Yes. My focus is the trades and construction, but information goes missing in logistics and service ' +
          'businesses too. We will find out on our call whether the digital check suits you.',
      },
      {
        question: 'What if no first step is worth it?',
        answer:
          'Then that is exactly what your results will say. You only get a quote if a first step really makes ' +
          'sense for your business.',
      },
    ],
  },
  contact: {
    eyebrowNumber: '06',
    eyebrow: 'Contact',
    heading: 'Where are things going missing for you right now?',
    lead:
      'Tell me about it in thirty minutes, free of charge. Afterwards you will know whether a digital check makes ' +
      'sense for your business.',
  },
};
