import { describe, it, expect } from 'vitest';
import { shellEn } from './shell.en';
import { heroEn } from './hero.en';
import { softwareEn } from './software.en';
import { voiceNoteEn } from './voice-note.en';
import { firstStepsEn } from './first-steps.en';
import { softwarePageEn } from './software-page.en';
import { solutionEnquiryEn } from './solution-enquiry.en';
import { solutionOfficeEn } from './solution-office.en';
import { solutionKnowledgeEn } from './solution-knowledge.en';
import { digitalCheckEn } from './digital-check.en';
import { referencesPageEn } from './references-page.en';
import { en } from '../en';

/* English copy that was reviewed and corrected: one voice, and the nav entries are
   named like the sections they lead to. */
describe('English section copy', () => {
  it('speaks of software that thinks ahead, nowhere of one that thinks along', () => {
    expect(shellEn.footer.tagline).toBe('Software that thinks ahead. From Siegburg, near Cologne and Bonn.');
    expect(heroEn.lead).toContain('software that thinks ahead');
    const all = JSON.stringify([shellEn, heroEn, softwareEn, voiceNoteEn, firstStepsEn]).toLowerCase();
    expect(all).not.toContain('thinks along');
    expect(all).not.toContain('think along');
  });

  it('names the nav entries like the sections they lead to', () => {
    expect(shellEn.header.howWeStart).toBe(firstStepsEn.heading);
    expect(shellEn.header.howWeStart).toBe('How we get started');
    expect(shellEn.header.software).toBe('Software & apps');
    expect(softwareEn.eyebrow).toBe('Software & apps');
  });

  it('keeps the sub-pages free of the literal translations a review found', () => {
    const pages = JSON.stringify([
      softwarePageEn, solutionEnquiryEn, solutionOfficeEn, solutionKnowledgeEn, digitalCheckEn, referencesPageEn,
    ]);
    for (const phrase of [
      'we work out when we talk', 'at a fixed price and a fixed date', 'as on a desk', 'part of your day that keeps getting stuck',
      'Three measures', 'for the bottom drawer', 'in your hand', 'One day with you',
      'speaks in their notes', 'at your place', 'homeowner associations', 'the first voice',
    ]) expect(pages).not.toContain(phrase);
  });

  it('spells enquiry the British way outside page titles and descriptions', () => {
    const shown = JSON.stringify(en, (key, value: unknown) => (/^meta(Title|Description)$/.test(key) ? undefined : value));
    expect(shown.toLowerCase()).not.toContain('inquir');
  });

  it('words the placeholder of the voice note like the rest of the page', () => {
    expect(voiceNoteEn.placeholder).toBe('The draft will appear here.');
  });
});
