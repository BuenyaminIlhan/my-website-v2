import type { SolutionPageText } from '../../solution-page/solution-page';
import { contactEn } from './contact.en';
import { firstStepsEn } from './first-steps.en';
import { afterFirstCall, firstCallEn, firstCallStep } from './first-call.en';
import { safetyEn } from './safety.en';

export const solutionEnquiryEn: SolutionPageText = {
  name: 'Enquiry assistant',
  metaTitle: 'Enquiry assistant for your business | Softlyx',
  metaDescription:
    'The enquiry assistant takes in enquiries, asks for whatever is missing and drafts your reply. For ' +
    'businesses in Siegburg, Cologne and Bonn.',
  head: {
    eyebrow: 'Enquiry assistant',
    title: 'Enquiries that reach you complete',
    lead:
      'Your customers get in touch when it suits them: in the evening, at the weekend, between two jobs. The ' +
      'enquiry assistant replies straight away, asks for whatever is missing, sorts the enquiry and drafts your ' +
      'reply. You read it, change whatever you like and send it.',
  },
  actions: {
    primary: contactEn.primary,
    secondary: contactEn.secondary,
    whatsappMessage: 'Hello, I am interested in the enquiry assistant and would like to talk to you about it.',
  },
  problem: {
    eyebrowNumber: '01',
    eyebrow: 'Today',
    heading: 'An ordinary day of enquiries',
    lead:
      'Enquiries never arrive when you have time for them. They come by phone, by email, on WhatsApp and through ' +
      'the form on your website. And nearly every time, something is missing.',
    moments: [
      {
        time: '07:40',
        text:
          'On site, you see on your phone an enquiry that came in through your website last night. Your hands are ' +
          'full. The earliest you can reply is this evening.',
      },
      {
        time: '12:30',
        text: 'Over lunch you read an email: ‘How much is a new bathroom?’ No address, no measurements, no photos.',
      },
      {
        time: '20:15',
        text:
          'In the evening you are at your desk, ringing people back, asking questions and waiting for answers. The ' +
          'quote gets written the evening after.',
      },
    ],
    cost:
      'Every incomplete enquiry costs you a call back, often two. It adds up week after week, and most of it comes ' +
      'out of your evenings. And anyone kept waiting too long for an answer asks someone else.',
  },
  tasks: {
    eyebrowNumber: '02',
    eyebrow: 'What it does',
    heading: 'What the assistant takes off your hands',
    lead:
      'It works only with what you approve: your services, the area you cover and the questions you would ask ' +
      'yourself.',
    items: [
      {
        title: 'It replies straight away',
        body:
          'On your website, in the evening and at the weekend too. It answers the usual questions from the details ' +
          'you have given it, such as whether you cover the customer’s town or what happens once they have got in touch.',
      },
      {
        title: 'It asks for what is missing',
        body:
          'What needs doing, where and by when? Are there photos or measurements? It asks the questions you would ' +
          'otherwise ask on the phone.',
      },
      {
        title: 'It sorts what comes in',
        body:
          'Enquiries from your website, and if you wish those by email and through messages as well, end up in one ' +
          'place, sorted by type and urgency. You can see at a glance what still needs an answer today.',
      },
      {
        title: 'It drafts your reply',
        body:
          'For every complete enquiry there is a draft ready: the reply to the customer, or a quote using your own ' +
          'templates. You check it, change it and send it yourself.',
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
        'You tell me what happens to enquiries that arrive in the evening or at the weekend. I tell you honestly ' +
          'whether the enquiry assistant is worth it for you.',
      ),
      // Then the way the home page tells it, numbered on from here.
      ...afterFirstCall([
        {
          ...firstStepsEn.steps[0],
          body:
            'I look at how enquiries reach you today and where they get stuck. Afterwards you have it in writing: ' +
            'what the assistant should do for you, what is worth doing and the range its price will fall in.',
        },
        {
          ...firstStepsEn.steps[1],
          body:
            'I set up the assistant with your own content and build it into your website. Before it goes live, we ' +
            'test it together with real questions from your working day.',
        },
        {
          ...firstStepsEn.steps[2],
          body:
            'Once it is live, I look after operation, updates and improvements. Every quarter you can see in figures ' +
            'how many enquiries it has answered and how many of them reached you complete.',
        },
      ]),
    ],
  },
  benefits: {
    eyebrowNumber: '04',
    eyebrow: 'Benefits',
    heading: 'What you get out of it',
    items: [
      {
        title: 'No enquiry gets left behind',
        body:
          'Even the one that comes in through your website on Saturday evening gets a reply and is waiting for you, ' +
          'complete, on Monday.',
      },
      {
        title: 'Less chasing on the phone',
        body:
          'What you need for a quote is usually there already. You pick up the phone when there is something worth ' +
          'talking through.',
      },
      {
        title: 'Customers are not kept waiting',
        body:
          'Anyone who gets in touch through your website hears back straight away and knows what happens next, without waiting for the ' +
          'next working day.',
      },
      {
        title: 'You decide in your own time',
        body: 'In the morning you see what has come in and decide who to ring back and who gets a quote.',
      },
    ],
    example: {
      label: 'Worked example, not a measurement',
      text:
        'Say 15 enquiries reach you each week, and complete details save you a quarter of an hour of chasing on ' +
        'each one. That comes to around 16 hours a month. How it really works out for you is something we look ' +
        'at together in the digital check.',
    },
  },
  demo: {
    eyebrow: 'Try it',
    heading: 'Write to an example business',
    lead:
      'Send an enquiry the way a customer would and see how the assistant follows up and what reaches the office ' +
      'in the end. The business is only an example.',
  },
  safety: {
    eyebrowNumber: '05',
    eyebrow: safetyEn.eyebrow,
    heading: 'What stays with you',
    items: [
      {
        title: 'Nothing binding without your say-so',
        body:
          'The assistant answers the usual questions itself, from what you have approved. Quotes, appointments and ' +
          'promises only go out once you send them.',
      },
      // The other two are the home page's own promises, taken over as they are.
      ...safetyEn.statements.slice(1),
    ],
  },
  questions: {
    eyebrowNumber: '06',
    eyebrow: 'Questions',
    heading: 'Questions about the enquiry assistant',
    items: [
      {
        question: 'Does the assistant reply to my customers itself?',
        answer:
          'Yes, to the usual questions and with follow-up questions, and only from what you have approved. It does ' +
          'not send a quote, agree an appointment or make a promise on its own. That is up to you.',
      },
      {
        question: 'What if it does not know something?',
        answer:
          'It only answers from what you have approved. If it does not know something, it says so honestly and ' +
          'passes the question on to you.',
      },
      {
        question: 'Which channels do the enquiries come through?',
        answer:
          'Usually your website to begin with. Email and messages such as WhatsApp can be added. We work out in the ' +
          'digital check which of them make sense for you.',
      },
      {
        question: 'Will my customers know that software is replying?',
        answer: 'Yes, it says so. And anyone who would rather speak to a person is shown how to reach you.',
      },
      {
        question: 'Do I need a new website for this?',
        answer:
          'Usually not. The assistant is built into your existing website. If your site is not suitable, you will ' +
          'find out beforehand, in the digital check.',
      },
      {
        question: 'How much does the enquiry assistant cost?',
        answer:
          'That depends on which channels your enquiries come through and what the assistant needs to know. You ' +
          'will know the price range after the digital check. Before we start, you get a quote for a fixed price, ' +
          'by a fixed date.',
      },
    ],
  },
  contact: {
    eyebrowNumber: '07',
    eyebrow: 'Contact',
    heading: 'How do your enquiries reach you today?',
    lead:
      'Tell me about it in thirty minutes, free of charge. Afterwards you will know whether the enquiry assistant ' +
      'suits your business.',
  },
};
