import type { SolutionPageText } from '../../solution-page/solution-page';
import { contactEn } from './contact.en';
import { firstStepsEn } from './first-steps.en';
import { afterFirstCall, firstCallEn, firstCallStep } from './first-call.en';
import { safetyEn } from './safety.en';

// No worked example: the offer concept names figures for the enquiry assistant only,
// and a page shows no figures it cannot back.
export const solutionOfficeEn: SolutionPageText = {
  name: 'Office assistant',
  metaTitle: 'Office assistant for your business | Softlyx',
  metaDescription:
    'The office assistant turns a voice note or a photo into a draft quote, report or receipt. You approve it. ' +
    'For businesses in Siegburg, Cologne and Bonn.',
  head: {
    eyebrow: 'Office assistant',
    title: 'From measuring up to a quote, the same day',
    lead:
      'After the visit you speak a few sentences into your phone or take a couple of photos. The office ' +
      'assistant turns that into a draft: a quote in your own layout with your own prices, a job report or a ' +
      'receipt ready to file. You or your office read it through, change what is not right and approve it. Only ' +
      'then does anything go out.',
  },
  actions: {
    primary: contactEn.primary,
    secondary: contactEn.secondary,
    whatsappMessage: 'Hello, I am interested in the office assistant and would like to talk to you about it.',
  },
  problem: {
    eyebrowNumber: '01',
    eyebrow: 'Today',
    heading: 'The day ends at the desk',
    lead:
      'During the day there is measuring, talking and the actual work. Most of the writing comes later: ' +
      'measurements, notes and receipts sit on scraps of paper, in your phone and in your head, and sooner or ' +
      'later someone has to type it all up.',
    moments: [
      {
        time: '09:15',
        text:
          'You are at a customer’s house measuring up for new windows. The measurements go on a scrap of paper, ' +
          'and you try to remember what the customer wants.',
      },
      {
        time: '16:30',
        text:
          'The day’s delivery notes are lying on the passenger seat. They go to the office, where someone types ' +
          'them up by hand.',
      },
      {
        time: '21:00',
        text:
          'After dinner you are at your desk typing up the measurements. You will not get the quote done tonight. ' +
          'It goes out a few days later.',
      },
    ],
    cost:
      'That way every quote gets written twice: once on paper, once on the computer. It costs you your evenings, ' +
      'and mistakes creep in as things are typed up, which means questions later. And a quote that arrives days ' +
      'later is rarely the first one.',
  },
  tasks: {
    eyebrowNumber: '02',
    eyebrow: 'What it does',
    heading: 'What the assistant prepares for you',
    lead:
      'It works inside your app or web app, with your own templates and prices. It writes the draft. Sending it ' +
      'is up to you.',
    items: [
      {
        title: 'A voice note becomes a quote',
        body:
          'After the visit you speak the measurements into your phone. That becomes a draft quote, with the items ' +
          'from your note and the prices from your own list.',
      },
      {
        title: 'A photo becomes a filed receipt',
        body:
          'A photo of the delivery note or the receipt is enough. The assistant picks out the details and enters ' +
          'them as a draft. All your office does is check them.',
      },
      {
        title: 'A few sentences become a report',
        body:
          'You or your team say in a few words what was done at the customer’s once the job is finished. That ' +
          'becomes a draft report, which someone in the office reads and approves.',
      },
      {
        title: 'It sticks to your templates',
        body:
          'Your layout, your templates, your price list. The draft looks like a quote from your own office, ' +
          'because it is built from your own material.',
      },
    ],
  },
  steps: {
    eyebrowNumber: '03',
    eyebrow: firstStepsEn.eyebrow,
    heading: firstStepsEn.heading,
    items: [
      firstCallStep(
        firstCallEn,
        'You tell me which paperwork takes up the most time for you and your team today. I tell you honestly ' +
          'whether the office assistant is worth it for you.',
      ),
      // Then the way the home page tells it, numbered on from here.
      ...afterFirstCall([
        {
          ...firstStepsEn.steps[0],
          body:
            'I look at how a measuring visit turns into a quote at your business today, and where notes, reports and ' +
            'receipts are typed up by hand. Afterwards you have it in writing: where the assistant should start, ' +
            'what is worth doing and the range its price will fall in.',
        },
        {
          ...firstStepsEn.steps[1],
          // Its own line: with the software built in, two to four weeks would not hold.
          sub: 'With a fixed date',
          body:
            'I build the feature into your app or web app and connect it to your price list and templates. If there ' +
            'is no software yet for it to sit on, that becomes part of the project. Before it goes live, I show your ' +
            'team how it works.',
        },
        {
          ...firstStepsEn.steps[2],
          body:
            'Once it is live, I look after operation, updates and improvements. Every quarter you can see in figures ' +
            'how long it takes from the visit to the quote being sent, and how many hours of paperwork are still ' +
            'left each week.',
        },
      ]),
    ],
  },
  benefits: {
    eyebrowNumber: '04',
    eyebrow: 'Benefits',
    heading: 'What changes for you',
    items: [
      {
        title: 'Quotes on the same day',
        body:
          'The draft is there straight after the visit. So your quote can reach the customer the same day, and ' +
          'whoever sends first often has the edge.',
      },
      {
        title: 'Evenings away from the desk',
        body: 'No more typing up at night. You read through a draft instead of writing a quote from scratch.',
      },
      {
        title: 'Fewer typos, fewer queries',
        body:
          'The measurements come from your note and the prices from your list. What is not written out twice ' +
          'cannot be copied out wrong.',
      },
      {
        title: 'Your office only checks',
        body:
          'Receipts and reports arrive as drafts. Your office checks and approves them instead of entering ' +
          'everything by hand.',
      },
    ],
  },
  demo: {
    eyebrow: 'Try it',
    heading: 'From voice note to draft quote',
    lead:
      'Listen to a short voice note recorded on the road and see the draft it turns into, waiting for approval. ' +
      'The business is only an example.',
  },
  safety: {
    eyebrowNumber: '05',
    eyebrow: safetyEn.eyebrow,
    heading: 'Approval stays with you',
    items: [
      {
        title: 'Drafts, not decisions',
        body:
          'The assistant writes the draft. Whether a quote, a report or a receipt is right is for you or your ' +
          'office to decide, and nothing is sent until you approve it.',
      },
      // The other two are the home page's own promises, taken over as they are.
      ...safetyEn.statements.slice(1),
    ],
  },
  questions: {
    eyebrowNumber: '06',
    eyebrow: 'Questions',
    heading: 'Questions about the office assistant',
    items: [
      {
        question: 'Does the assistant send quotes to my customers itself?',
        answer:
          'No. It prepares the draft, and you or your office send it once it is right. Until then it stays a draft.',
      },
      {
        question: 'Do I need an app of my own for this?',
        answer:
          'The assistant is a feature in your app or web app. If you already have a solution from me, it is added ' +
          'as the next stage. If there is no suitable software yet, that becomes part of the project. Which of ' +
          'these applies to you is something the digital check shows.',
      },
      {
        question: 'How does it know my prices?',
        answer:
          'From your own price list and templates. I connect both when I set it up, so the draft looks and adds ' +
          'up like a quote from your own office.',
      },
      {
        question: 'What if a draft is wrong?',
        answer:
          'Then you change it before it goes out. That is exactly what the approval step is for: every draft is ' +
          'read before a customer sees it.',
      },
      {
        question: 'Can my team use it too?',
        answer:
          'Yes. Whoever is out on a job dictates their notes, and the office checks and approves. Before it goes ' +
          'live, I show everyone how it works.',
      },
      {
        question: 'How much does the office assistant cost?',
        answer:
          'That depends on which paperwork it should prepare and whether there is already software for it to sit ' +
          'on. You will know the price range after the digital check. Before we start, you get a quote for a fixed ' +
          'price, by a fixed date.',
      },
    ],
  },
  contact: {
    eyebrowNumber: '07',
    eyebrow: 'Contact',
    heading: 'How does a measuring visit become a quote at your business?',
    lead:
      'Tell me in thirty minutes, free of charge, how quotes, reports and receipts get done in your business today. ' +
      'Afterwards you will know whether the office assistant would take work off your hands.',
  },
};
