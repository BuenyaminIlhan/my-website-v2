import type { SolutionPageText } from '../../solution-page/solution-page';
import { contactEn } from './contact.en';
import { firstStepsEn } from './first-steps.en';
import { afterFirstCall, firstCallEn, firstCallStep } from './first-call.en';
import { safetyEn } from './safety.en';

// No worked example: the offer concept names figures for the enquiry assistant only,
// and a page shows no figures it cannot back.
export const solutionKnowledgeEn: SolutionPageText = {
  name: 'Knowledge assistant',
  metaTitle: 'Knowledge assistant for your business | Softlyx',
  metaDescription:
    'The knowledge assistant answers your team’s questions from your own records and names the source. For ' +
    'businesses in Siegburg, Cologne and Bonn.',
  head: {
    eyebrow: 'Knowledge assistant',
    title: 'Your team finds the answer without ringing you',
    lead:
      'Where is the wholesaler’s price list? What was agreed with that customer? The knowledge assistant answers ' +
      'questions like these from your business’s own records and tells you where the answer is written. If it ' +
      'finds nothing, it says so.',
  },
  actions: {
    primary: contactEn.primary,
    secondary: contactEn.secondary,
    whatsappMessage: 'Hello, I am interested in the knowledge assistant and would like to talk to you about it.',
  },
  problem: {
    eyebrowNumber: '01',
    eyebrow: 'Today',
    heading: 'Every question ends up with you',
    lead:
      'The price lists, manuals, old jobs and agreements all exist. They are just scattered: in a folder, in an ' +
      'inbox, in chat threads and in the heads of a few colleagues. Anyone who needs to know something rings the ' +
      'person who knows.',
    moments: [
      {
        time: '07:10',
        text:
          'Your new starter is at a customer’s, looking at a system he has never seen. The manual is somewhere in ' +
          'the office. He rings you.',
      },
      {
        time: '11:00',
        text:
          'A customer gets in touch about an older job. Only one colleague knows what was agreed back then, and ' +
          'he is on holiday this week.',
      },
      {
        time: '14:45',
        text:
          'You are up a ladder and the phone goes again. This time it is about a price that sits in a list only ' +
          'you can find.',
      },
    ],
    cost:
      'Each of these questions only takes a few minutes. But every one pulls you away from the job, and your team ' +
      'waits until you have time. And when an experienced colleague leaves, what they know leaves with them.',
  },
  tasks: {
    eyebrowNumber: '02',
    eyebrow: 'What it does',
    heading: 'What the assistant does for your team',
    lead:
      'It only knows what you give it: your price lists, manuals, old jobs and agreements. And it only answers ' +
      'the people you give access to.',
    items: [
      {
        title: 'It searches so your team does not have to',
        body:
          'Your team asks in their own words, the way they would ask a colleague. It looks for the answer in the ' +
          'records you have given it.',
      },
      {
        title: 'It shows where the answer is',
        body:
          'With every answer it names the source: which list, which job, which manual. So anyone can check for ' +
          'themselves.',
      },
      {
        title: 'It says when it finds nothing',
        body:
          'If your records hold nothing on a question, it says so plainly. The question then goes to you, or to ' +
          'the colleague who knows, just as it does today.',
      },
      {
        title: 'It is wherever your team is',
        body:
          'On a phone out at a customer’s or on the computer in the office. Asking a question is as quick as ' +
          'sending a message.',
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
        'You tell me where your team looks for answers today and who they ring for them. I tell you honestly ' +
          'whether the knowledge assistant is worth it for you.',
      ),
      // Then the way the home page tells it, numbered on from here.
      ...afterFirstCall([
        {
          ...firstStepsEn.steps[0],
          body:
            'I look at where your price lists, manuals, jobs and agreements are kept, and which questions keep ' +
            'landing on your desk. Afterwards you have it in writing: which records the assistant should know, what ' +
            'is worth doing and the range its price will fall in.',
        },
        {
          ...firstStepsEn.steps[1],
          // Its own line: the offer concept gives this assistant three to four weeks.
          sub: 'Usually three to four weeks',
          body:
            'I go through your records, read them in and set up who can see what, along with a screen for phone and ' +
            'office. Before it goes live, we test it with real questions from your team.',
        },
        {
          ...firstStepsEn.steps[2],
          body:
            'Once it is live, I look after operation, updates and improvements. Every quarter you can see in figures ' +
            'how many questions it has answered and how often your team still had to come to you.',
        },
      ]),
    ],
  },
  benefits: {
    eyebrowNumber: '04',
    eyebrow: 'Benefits',
    heading: 'What it does for you',
    items: [
      {
        title: 'Fewer interruptions',
        body:
          'Your phone rings less often about things that were written down long ago. You can stay with the job in ' +
          'front of you.',
      },
      {
        title: 'New starters find their feet sooner',
        body: 'Whoever is new looks things up themselves and does not have to ask someone about every little thing.',
      },
      {
        title: 'Know-how stays in the business',
        body:
          'Whatever is written down, your team can find again. Even when the colleague who knew is on holiday or ' +
          'has moved on.',
      },
      {
        title: 'Answers you can check',
        body:
          'Because every answer comes with its source, nobody has to take it on trust. A quick look at the list or ' +
          'the job is enough.',
      },
    ],
  },
  demo: {
    eyebrow: 'Try it',
    heading: 'Ask an example business',
    lead:
      'Ask a question the way a colleague would and see what an answer with its source looks like. The business ' +
      'and its records are only an example.',
  },
  safety: {
    eyebrowNumber: '05',
    eyebrow: safetyEn.eyebrow,
    heading: 'Your know-how stays with you',
    items: [
      {
        title: 'For your team only',
        body:
          'The knowledge assistant is there for your business, not for the public. Only the people you give access ' +
          'to can ask it anything, and we agree together who may see what when it is set up.',
      },
      // The home page's "everything in writing", taken over as it is. Its third promise is
      // about customers and does not fit a tool for the own team: this page has its own.
      safetyEn.statements[1],
      {
        title: 'Always with its source',
        body: 'With every answer, your team sees where it comes from and can look it up for themselves.',
      },
    ],
  },
  questions: {
    eyebrowNumber: '06',
    eyebrow: 'Questions',
    heading: 'Questions about the knowledge assistant',
    items: [
      {
        question: 'Where do its answers come from?',
        answer:
          'From the records you give it: price lists, manuals, old jobs, agreements. We decide together which ' +
          'ones. With every answer it names the source.',
      },
      {
        question: 'What if it finds nothing?',
        answer: 'Then it says so, and the question goes to you or to the colleague who knows, just as it does today.',
      },
      {
        question: 'Can it get things wrong?',
        answer:
          'Yes, it can happen, for instance when a document is out of date. That is why every answer shows where it ' +
          'comes from. Anyone who is unsure can look it up there.',
      },
      {
        question: 'Who can use it?',
        answer:
          'Only the staff you give access to, on their phones and on the computer in the office. Your customers ' +
          'cannot get in.',
      },
      {
        question: 'Do we have to tidy everything up first?',
        answer:
          'Not beforehand. I go through your records and read in what is needed. Which ones those are and what is ' +
          'still missing is something the digital check shows.',
      },
      {
        question: 'How much does the knowledge assistant cost?',
        answer:
          'That depends on which records it should know, where they are kept today and who gets access. You will ' +
          'know the price range after the digital check. Before we start, you get a quote for a fixed price, by a ' +
          'fixed date.',
      },
    ],
  },
  contact: {
    eyebrowNumber: '07',
    eyebrow: 'Contact',
    heading: 'Which questions keep landing on your desk?',
    lead:
      'Tell me about them in thirty minutes, free of charge. Afterwards you will know whether the knowledge ' +
      'assistant can give your team the answers they now come to you for.',
  },
};
