import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ContactWizard } from './contact-wizard';
import { LangService } from '../services/lang.service';
import { InquiryService } from '../services/inquiry.service';
import { MAIL_ENDPOINT, SITE_CONFIG } from '../config/site.config';
import { de } from '../i18n/de';
import { en } from '../i18n/en';
import { host } from '../../testing/fixture';

/* What the shortened form must still do, pinned apart from the behaviour specs:
   the spam trap, the endpoint and the address stay, the budget is gone. */
describe('ContactWizard request and markup', () => {
  let fixture: ComponentFixture<ContactWizard>;
  let wizard: ContactWizard;
  let fetchMock: ReturnType<typeof vi.fn>;

  const create = (lang: 'de' | 'en' = 'de') => {
    TestBed.inject(LangService).applyRoute(lang, 'home');
    fixture = TestBed.createComponent(ContactWizard);
    wizard = fixture.componentInstance;
    fixture.detectChanges();
  };
  const goTo = (step: 1 | 2 | 3) => {
    wizard.step.set(step);
    fixture.detectChanges();
  };

  beforeEach(() => {
    fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal('fetch', fetchMock);
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    TestBed.inject(InquiryService).projectType.set('');
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('posts to the unchanged endpoint with the spam trap field and without a budget', async () => {
    create();
    wizard.timeline.set('Flexibel');

    await wizard.send();

    const [url, init] = fetchMock.mock.calls[0] as [string, { method: string; body: string }];
    expect(url).toBe('https://softlyx.de/send_mail/send_mail.php');
    expect(url).toBe(MAIL_ENDPOINT);
    expect(init.method).toBe('POST');
    const body = new URLSearchParams(init.body);
    expect(body.has('hp_contact_ref')).toBe(true);
    expect(body.get('hp_contact_ref')).toBe('');
    expect(body.has('budget')).toBe(false);
    expect([...body.keys()].sort()).toEqual(
      ['email', 'form', 'hp_contact_ref', 'lang', 'message', 'name', 'scope', 'timeline', 'topic'],
    );
  });

  it('keeps the mail address of the site in the fallback link', () => {
    create();
    expect(wizard.mailtoHref().startsWith(`mailto:${SITE_CONFIG.email}?`)).toBe(true);
  });

  /* The form sits on the new home page: its first step names the new offer first,
     and its texts follow the text rules of the new pages (no dashes). */
  it('offers the assistant and the digital check first, in texts without dashes', () => {
    for (const texts of [de, en]) {
      const wizardTexts = texts.wizard;
      expect(wizardTexts.types.slice(0, 2).map(type => type.key)).toEqual(['assistant', 'digitalCheck']);
      const copy = [
        ...wizardTexts.steps,
        wizardTexts.typeTitle,
        ...wizardTexts.types.flatMap(type => [type.label, type.desc]),
        wizardTexts.frameTitle,
        ...wizardTexts.timelines,
        texts.contact.successTitle,
        texts.contact.successSub,
      ].join(' ');
      expect(copy).not.toMatch(/[\u2013\u2014]/);
    }
  });

  it('keeps no budget text in either language', () => {
    for (const texts of [de, en]) {
      expect(Object.keys(texts.wizard)).not.toContain('budgets');
      expect(Object.keys(texts.wizard)).not.toContain('budgetLabel');
    }
  });

  it.each(['de', 'en'] as const)('shows no budget choice on step 2 in %s', lang => {
    create(lang);
    goTo(2);
    const el = host(fixture);

    expect(el.querySelectorAll('.chip').length).toBe((lang === 'de' ? de : en).wizard.timelines.length);
    expect(el.querySelector('textarea#wizard-details')).not.toBeNull();
    expect(el.textContent).not.toMatch(/budget|€/i);
  });

  it('has no form in the first view, so nothing can be sent before the script runs', () => {
    create();
    expect(host(fixture).querySelector('form')).toBeNull();
  });

  it('keeps the spam trap hidden from people and assistive technology on step 3', () => {
    create();
    goTo(3);
    const trap = host(fixture).querySelector<HTMLInputElement>('.hp-field');

    expect(trap?.getAttribute('aria-hidden')).toBe('true');
    expect(trap?.querySelector('input')?.getAttribute('tabindex')).toBe('-1');
    expect(trap?.querySelector('input')?.getAttribute('autocomplete')).toBe('off');
  });

  it('announces a failed send and offers the mail way out', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 500 });
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    create();
    goTo(3);

    await wizard.send();
    fixture.detectChanges();

    const note = host(fixture).querySelector('.wz-error');
    expect(note?.getAttribute('role')).toBe('alert');
    expect(note?.querySelector('a')?.getAttribute('href')).toBe(wizard.mailtoHref());
  });

  it('has no inline styles on any step or on the success screen', () => {
    create();
    for (const step of [1, 2, 3] as const) {
      goTo(step);
      expect(host(fixture).querySelectorAll('[style]').length).toBe(0);
    }
    wizard.sent.set(true);
    fixture.detectChanges();
    expect(host(fixture).querySelectorAll('[style]').length).toBe(0);
  });

  it('uses the shared buttons for back, next and send', () => {
    create();
    goTo(2);
    const buttons = () => Array.from(host(fixture).querySelectorAll('.wizard-nav button'));
    expect(buttons().every(b => b.classList.contains('sx-btn'))).toBe(true);
    goTo(3);
    expect(host(fixture).querySelector('button[type="submit"]')?.classList.contains('sx-btn--solid')).toBe(true);
  });
});
