/** Placeholder for the entered host in `messageWithSite`. Replaced as plain text. */
export const HANDOFF_HOST_PLACEHOLDER = '{host}';

/**
 * Texts of the check console's next step: the two ways to write, and the prepared
 * message. Nothing here claims that the visitor's own site was read or measured.
 */
export interface CheckHandoffText {
  eyebrow: string;
  heading: string;
  lead: string;
  whatsapp: string;
  email: string;
  /** Small label above the prepared message. */
  messageLabel: string;
  /** Contains HANDOFF_HOST_PLACEHOLDER once. */
  messageWithSite: string;
  messageWithoutSite: string;
  mailSubject: string;
  copy: string;
  copied: string;
  copyFailed: string;
}

export const checkHandoffEn: CheckHandoffText = {
  eyebrow: 'Next step',
  heading: 'Shall I take a look at yours?',
  lead: 'Drop me a short message. You will get an honest view of what is really worth doing for your business.',
  whatsapp: 'Message me on WhatsApp',
  email: 'Send me an email',
  messageLabel: 'Your message, ready to send',
  messageWithSite:
    'Hello, I have just looked at the example on your website. Could you take a look at my website {host}? I would like to talk it over.',
  messageWithoutSite:
    'Hello, I have just looked at the example on your website. Could you take a look at my business? I would like to talk it over.',
  mailSubject: 'Enquiry after the example on your website',
  copy: 'Copy text',
  copied: 'Copied. You can paste the text now.',
  copyFailed: 'Copying did not work here. The text is selected, so you can copy it by hand.',
};
