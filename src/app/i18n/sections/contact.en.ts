/** Texts of the contact section. Both languages share this shape. */
export interface ContactText {
  eyebrowNumber: string;
  eyebrow: string;
  heading: string;
  lead: string;
  /** Solid button: jumps to the form below. */
  primary: string;
  /** Line button: opens WhatsApp. */
  secondary: string;
  /** Prefilled WhatsApp message. Plain text; the component encodes it. */
  whatsappMessage: string;
  /** The two labels in the middle of the dial (decorative, hidden from assistive tech). */
  dial: { readonly value: string; readonly unit: string };
}

export const contactEn: ContactText = {
  eyebrowNumber: '09',
  eyebrow: 'Contact',
  heading: 'Tell me where things get stuck.',
  lead: 'Thirty minutes, free of charge. Afterwards you will know whether I can help you, and how.',
  primary: 'Book a call',
  secondary: 'Message me on WhatsApp',
  whatsappMessage: 'Hello, I would like to talk to you about my business.',
  dial: { value: '30', unit: 'minutes' },
};
