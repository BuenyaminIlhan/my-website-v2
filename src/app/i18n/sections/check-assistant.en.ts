import type { ChatLabels } from '../../shared/chat-log/chat-log';

/** One suggested question with its fixed answer. `id` is stable and language independent. */
export interface CheckAssistantQuestion {
  id: string;
  question: string;
  answer: string;
}

/** A named group of small chips in the panel, for example the services. */
export interface CheckAssistantGroup {
  title: string;
  items: readonly string[];
}

/**
 * Texts of the example assistant in the check result. Both languages share this shape.
 * Every sentence belongs to the fixed example (a plumbing and heating firm): nothing
 * claims that the visitor's own website was read.
 */
export interface CheckAssistantText {
  /** Marks the block as an example, shown next to the heading. */
  badge: string;
  heading: string;
  lead: string;
  greeting: string;
  /** Words for screen readers in the conversation. */
  labels: ChatLabels;
  questions: readonly CheckAssistantQuestion[];
  panelTitle: string;
  groups: readonly CheckAssistantGroup[];
  panelFoot: string;
}

export const checkAssistantEn: CheckAssistantText = {
  badge: 'Example',
  heading: 'An assistant to try out',
  lead: 'This is the example firm’s assistant. Ask it what customers would ask.',
  greeting: 'Good day. How can I help?',
  labels: { visitor: 'You', assistant: 'Assistant', log: 'Conversation with the example assistant' },
  questions: [
    {
      id: 'bathroom',
      question: 'Do you fit bathrooms in Hennef?',
      answer:
        'Yes, Hennef is within our area. So the office can quote you properly: roughly how big is the bathroom, and do you have any photos handy?',
    },
    {
      id: 'heating',
      question: 'What does a new heating system cost?',
      answer:
        'It depends on the house and the type of heating, so any figure here would be a guess. Tell me the year it was built and the floor area, and the firm will come back to you with a proper estimate.',
    },
    {
      id: 'leak',
      question: 'There is a leak, what now?',
      answer:
        'Please turn off the main stopcock first. You will find the emergency number on the website. I will pass your report to the office at the same time.',
    },
  ],
  panelTitle: 'What the assistant knows',
  groups: [
    { title: 'Services', items: ['Bathrooms', 'Heating', 'Emergency call-outs'] },
    { title: 'Area covered', items: ['Siegburg', 'Troisdorf', 'Hennef'] },
  ],
  panelFoot: 'Details of the example firm',
};
