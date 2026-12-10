import { describe, it, expect } from 'vitest';
import { shellEn } from './shell.en';
import { heroEn } from './hero.en';
import { softwareEn } from './software.en';
import { voiceNoteEn } from './voice-note.en';
import { firstStepsEn } from './first-steps.en';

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

  it('words the placeholder of the voice note like the rest of the page', () => {
    expect(voiceNoteEn.placeholder).toBe('The draft will appear here.');
  });
});
