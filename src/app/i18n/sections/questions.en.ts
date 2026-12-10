export interface QuestionItem {
  question: string;
  answer: string;
}

/** Texts of the questions section. Both languages share this shape. */
export interface QuestionsText {
  eyebrowNumber: string;
  eyebrow: string;
  heading: string;
  items: readonly QuestionItem[];
}

export const questionsEn: QuestionsText = {
  eyebrowNumber: '08',
  eyebrow: 'Questions',
  heading: 'What businesses want to know first',
  items: [
    {
      question: 'How much does it cost?',
      answer:
        'That depends on what your business needs. ' +
        'So we start with a conversation, followed by a quote at a fixed price. ' +
        'You know exactly where you stand before we begin.',
    },
    {
      question: 'Is my data safe?',
      answer:
        'You get in writing what is stored and who has access. ' +
        'And quotes, prices or promises only go out to your customers with your approval.',
    },
    {
      question: 'What if the assistant says something wrong?',
      answer:
        'It answers only from what you have approved for it. ' +
        'If it does not know something, it says so honestly and passes the question on to your office.',
    },
    {
      question: 'Does this replace my staff?',
      answer:
        'No. It takes over what nobody enjoys doing: retyping, searching, chasing people by phone. ' +
        'The real work stays with people.',
    },
    {
      question: 'We are not a trade business. Is this still for us?',
      answer:
        'Yes. Slips of paper, callbacks and endless searching happen in every office, ' +
        'whether in the trades, logistics or services.',
    },
  ],
};
