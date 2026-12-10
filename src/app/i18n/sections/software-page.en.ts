import type { SoftwarePageText } from '../../software-page/software-page';
import { firstStepsEn } from './first-steps.en';

export const softwarePageEn: SoftwarePageText = {
  name: 'Software & apps',
  metaTitle: 'Software and apps for your business | Softlyx',
  metaDescription:
    'Web apps, apps for iPhone and Android, websites and looking after them. For businesses in Siegburg, ' +
    'Cologne and Bonn, for a fixed price, by a fixed date.',
  head: {
    eyebrow: 'Software & apps',
    title: 'Software that fits the way you work',
    lead:
      'I build web apps, apps for iPhone and Android, and websites for businesses in Siegburg, Cologne, Bonn and ' +
      'the Rhein-Sieg district. Nothing off the shelf: each one is made for exactly the part of your work that is ' +
      'causing trouble right now. And once it is up and running, I stay on hand.',
  },
  actions: {
    primary: 'Book a call',
    secondary: 'Message me on WhatsApp',
    whatsappMessage: 'Hello, I would like to talk to you about software for my business.',
  },
  cards: {
    eyebrowNumber: '01',
    eyebrow: 'What I build',
    heading: 'Where I can help',
    lead: 'It usually starts with one thing. We will work out together which of these is right for you.',
    items: [
      {
        id: 'webapp',
        title: 'Web apps',
        body:
          'For jobs that currently live in spreadsheets, on scraps of paper or in WhatsApp. I build them around the ' +
          'way your business really works, from a small tool for the office to a platform for your customers.',
        link: 'More about web apps',
      },
      {
        id: 'mobile',
        title: 'Apps for iPhone and Android',
        body:
          'For anyone who works on the move: measurements, photos and signatures right there with the customer. ' +
          'Whatever is recorded on site never has to be typed up again in the office.',
        link: 'Talk to me about your app',
      },
      {
        id: 'website',
        title: 'Websites',
        body:
          'Fast, easy to find on Google and built so that visitors turn into enquiries. Designed for you rather than ' +
          'put together from a template, and just as good on a phone as on a computer.',
        link: 'More about websites',
      },
      {
        id: 'optimisation',
        title: 'Improving your current website',
        body:
          'Is your website showing its age, or slow to load? I take a close look and fix whatever is holding back ' +
          'your visitors and Google, rather than starting again from scratch.',
        link: 'More about optimisation',
      },
      {
        id: 'care',
        title: 'Care and upkeep',
        body:
          'Once it is live, I look after updates, security and any changes you would like. You have one person to ' +
          'talk to, not a helpline.',
        link: 'More about care and upkeep',
      },
    ],
  },
  steps: {
    eyebrowNumber: '02',
    eyebrow: 'Step by step',
    heading: 'How a project runs',
    items: [
      {
        number: '01',
        title: 'First, a conversation',
        sub: 'Thirty minutes, free of charge',
        body:
          'You tell me where things keep getting stuck. I listen, ask questions and tell you honestly whether I can ' +
          'help, and how.',
      },
      // Then the way the home page tells it, link included, numbered on from here.
      ...firstStepsEn.steps.map((step, i) => ({ ...step, number: `0${i + 2}` })),
    ],
  },
  assistants: {
    eyebrowNumber: '03',
    eyebrow: 'Assistants',
    heading: 'Where the assistants fit in',
    paragraphs: [
      'The assistants you can read about on my home page do not replace a website or an app. They build on what ' +
        'is already there.',
      'The enquiry assistant, for instance, is built into the website you already have. And if I have already ' +
        'built something for you, the assistant simply becomes the next step.',
    ],
    link: 'More about the enquiry assistant',
  },
  questions: {
    eyebrowNumber: '04',
    eyebrow: 'Questions',
    heading: 'Questions about software and apps',
    items: [
      {
        question: 'Do I need a big system straight away?',
        answer:
          'No. We start with one thing, usually the routine that costs you the most time. Once that is running, you ' +
          'decide whether to go further, and how.',
      },
      {
        question: 'What does a web app or a website cost?',
        answer:
          'That depends on what your business needs. You will know the price range after the digital check. ' +
          'Before we start, you get a quote for a fixed price, by a fixed date.',
      },
      {
        question: 'Do I have to replace my current website?',
        answer:
          'Not necessarily. Often it is enough to fix what is slowing it down: loading time, how easily it is found, ' +
          'how it looks. I will tell you honestly whether that is worth it or whether starting afresh makes more ' +
          'sense.',
      },
      {
        question: 'Who looks after it once it is live?',
        answer:
          'I do. I handle every project myself, from the first conversation to maintenance. Updates, security and ' +
          'changes all come through me, with no helpline and no ticket system.',
      },
    ],
  },
  contact: {
    eyebrowNumber: '05',
    eyebrow: 'Contact',
    heading: 'Where are things getting stuck for you?',
    lead:
      'Tell me about it in thirty minutes, free of charge. Afterwards you will know whether I can help you, and how.',
  },
};
