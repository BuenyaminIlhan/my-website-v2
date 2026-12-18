import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { Route, provideRouter } from '@angular/router';
import { By } from '@angular/platform-browser';
import { Meta, Title } from '@angular/platform-browser';
import {
  DIGITAL_CHECK_PATH_STEP,
  DIGITAL_CHECK_PROJECT_TYPE,
  DigitalCheckPage,
  DigitalCheckText,
} from './digital-check-page';
import { LangService } from '../services/lang.service';
import { presetState } from '../contact-wizard/form-preset';
import { ContactWizard } from '../contact-wizard/contact-wizard';
import { SITE_CONFIG } from '../config/site.config';
import { Reveal } from '../motion/reveal/reveal';
import { routes } from '../app.routes';
import { DIGITAL_CHECK_KEY, absoluteUrl } from '../i18n/route-map';
import { Lang } from '../i18n/translations';
import { de } from '../i18n/de';
import { en } from '../i18n/en';
import { digitalCheckDe } from '../i18n/sections/digital-check.de';
import { digitalCheckEn } from '../i18n/sections/digital-check.en';
import { firstStepsDe } from '../i18n/sections/first-steps.de';
import { firstStepsEn } from '../i18n/sections/first-steps.en';
import { firstCallDe } from '../i18n/sections/first-call.de';
import { firstCallEn } from '../i18n/sections/first-call.en';
import { TEXT_RULE_CONFIG, TEXT_SCAN, checkText } from '../../testing/text-rules';
import { namesOwner } from '../../testing/owner-name';
import { host } from '../../testing/fixture';
import { expectModifierClickLeavesNothing, linkStates } from '../../testing/link-state';
import { compiledCss } from '../../testing/compiled-css';

/** Text of an element with runs of white space folded, as a reader would hear it. */
const said = (el: Element | null): string => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();

/** Every piece of text the page shows, in reading order. */
function allTexts(t: DigitalCheckText): string[] {
  const heads = [t.audience, t.day, t.result, t.path, t.questions, t.contact];
  return [
    t.head.eyebrow, t.head.title, t.head.lead, t.actions.primary, t.actions.secondary,
    ...heads.flatMap(h => [h.eyebrowNumber, h.eyebrow, h.heading, h.lead ?? '']),
    ...t.audience.items.flatMap(p => [p.title, p.body]),
    ...[...t.day.items, ...t.path.items].flatMap(s => [s.number, s.title, s.sub, s.body]),
    ...t.result.items.flatMap(p => [p.title, p.body]), t.result.note,
    ...t.questions.items.flatMap(q => [q.question, q.answer]),
  ].filter(Boolean);
}

describe('DigitalCheckPage', () => {
  let fixture: ComponentFixture<DigitalCheckPage>;

  const render = (lang: Lang): HTMLElement => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    TestBed.inject(LangService).applyRoute(lang, DIGITAL_CHECK_KEY);
    fixture = TestBed.createComponent(DigitalCheckPage);
    fixture.detectChanges();
    return host(fixture);
  };

  beforeEach(() => {
    const canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  });

  afterEach(() => {
    document.head.querySelectorAll('link[rel="canonical"], link[rel="alternate"][hreflang]').forEach(el => el.remove());
    document.getElementById('page-jsonld')?.remove();
  });

  describe.each([
    ['de', digitalCheckDe, '/', '/digital-check/'],
    ['en', digitalCheckEn, '/en', '/en/digital-check/'],
  ] as const)('in %s', (lang, t, home, path) => {
    let el: HTMLElement;
    beforeEach(() => { el = render(lang); });

    it('shows every text of the page in this language', () => {
      const shown = said(el);
      for (const piece of allTexts(t)) expect(shown).toContain(piece.replace(/\s+/g, ' '));
    });

    it('has exactly one h1, the title, and headings that never skip a level', () => {
      expect(el.querySelectorAll('h1').length).toBe(1);
      expect(said(el.querySelector('h1'))).toBe(t.head.title);
      const levels = Array.from(el.querySelectorAll('h1, h2, h3')).map(h => Number(h.tagName[1]));
      levels.forEach((level, i) => { if (i > 0) expect(level - levels[i - 1]).toBeLessThanOrEqual(1); });
      expect(levels[0]).toBe(1);
    });

    it('labels every section by its own heading, in the order of the page', () => {
      const sections = Array.from(el.querySelectorAll('section'));
      expect(sections.map(s => s.id)).toEqual(['', 'fuer-wen', 'tag', 'ergebnis', 'danach', 'fragen', 'kontakt']);
      for (const section of sections) {
        const heading = el.querySelector(`[id="${section.getAttribute('aria-labelledby')}"]`);
        expect(heading?.matches('h1, h2')).toBe(true);
        expect(section.contains(heading)).toBe(true);
      }
      expect(sections.slice(1).every(s => s.classList.contains('sx-section'))).toBe(true);
    });

    it('lets both main actions lead to the enquiry form on the home page and preselect the digital check', () => {
      const primaries = Array.from(el.querySelectorAll<HTMLAnchorElement>('a.sx-btn--solid'));
      expect(primaries.length).toBe(2);
      for (const link of primaries) {
        expect(said(link)).toBe(t.actions.primary);
        expect(link.getAttribute('href')).toBe(`${home}#contact`);
      }
      // The preselection travels with the navigation; how the form reads it:
      // contact-wizard.preset.spec.ts.
      expect(linkStates(fixture, 'a.sx-btn--solid')).toEqual([presetState(DIGITAL_CHECK_PROJECT_TYPE), presetState(DIGITAL_CHECK_PROJECT_TYPE)]);
      expect(DIGITAL_CHECK_PROJECT_TYPE).toBe('digitalCheck');
    });

    it('leaves nothing behind in this tab after a click on the main action with a modifier key', async () => {
      await expectModifierClickLeavesNothing(fixture, el.querySelectorAll<HTMLAnchorElement>('a.sx-btn--solid')[0]);
      const form = TestBed.createComponent(ContactWizard);
      form.detectChanges();
      expect(form.componentInstance.projectType()).toBe('');
    });

    it('preselects a kind of project the enquiry form offers, under the name the page uses', () => {
      const types = (lang === 'de' ? de : en).wizard.types;
      const type = types.find(candidate => candidate.key === DIGITAL_CHECK_PROJECT_TYPE);
      expect(type?.label).toBe(t.name);
    });

    it('offers WhatsApp as the quiet second action, in a new tab with the encoded message', () => {
      const links = Array.from(el.querySelectorAll<HTMLAnchorElement>('a.sx-btn--line'));
      expect(links.length).toBe(2);
      for (const link of links) {
        expect(said(link)).toBe(t.actions.secondary);
        expect(link.getAttribute('href'))
          .toBe(`https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(t.actions.whatsappMessage)}`);
        expect(link.getAttribute('target')).toBe('_blank');
        expect(link.getAttribute('rel')).toBe('noopener');
      }
    });

    it('asks the questions with native details and summary, the question as h3, the first one open', () => {
      const items = Array.from(el.querySelectorAll('details'));
      expect(items.map(item => item.open)).toEqual(items.map((_, i) => i === 0));
      expect(items.length).toBe(t.questions.items.length);
      expect(items.length).toBeGreaterThanOrEqual(4);
      expect(items.length).toBeLessThanOrEqual(6);
      items.forEach((item, i) => {
        expect(said(item.querySelector('summary h3'))).toBe(t.questions.items[i].question);
        expect(said(item.querySelector('summary + p'))).toBe(t.questions.items[i].answer);
      });
    });

    it('keeps real spaces between pieces that sit side by side', () => {
      const first = t.day.items[0];
      expect(said(el.querySelector('#tag li'))).toBe(`${first.number} ${first.title} ${first.sub} ${first.body}`);
      const sign = t.audience.items[0];
      expect(said(el.querySelector('#fuer-wen li'))).toBe(`${sign.title} ${sign.body}`);
      const part = t.result.items[0];
      expect(said(el.querySelector('#ergebnis li'))).toBe(`01 ${part.title} ${part.body}`);
    });

    it('lists the four steps of the day and the four steps of the way as ordered lists', () => {
      expect(el.querySelectorAll('#tag ol > li').length).toBe(4);
      expect(el.querySelectorAll('#danach ol > li').length).toBe(4);
      expect(el.querySelectorAll('#ergebnis ul > li').length).toBe(4);
    });

    it('marks the digital check as the current step of the way, and only that one', () => {
      const steps = Array.from(el.querySelectorAll('#danach li'));
      expect(steps.map(li => li.getAttribute('aria-current'))).toEqual(
        steps.map((_, i) => (i === DIGITAL_CHECK_PATH_STEP ? 'step' : null)),
      );
      expect(t.path.items[DIGITAL_CHECK_PATH_STEP].title.toLowerCase()).toContain(t.name.toLowerCase());
    });

    it('walks the whole way from the free call, with the steps after the check as the home page has them', () => {
      const home = lang === 'de' ? firstStepsDe : firstStepsEn;
      expect(t.path.heading).toBe(lang === 'de' ? 'Vom ersten Gespräch bis zum laufenden Betrieb' : 'From our first conversation to day-to-day running');
      // The free call is the shared first step of every sub-page: title and line from its own file.
      const call = lang === 'de' ? firstCallDe : firstCallEn;
      expect([t.path.items[0].title, t.path.items[0].sub]).toEqual([call.title, call.sub]);
      expect(t.path.items[0].sub).toMatch(lang === 'de' ? /^Dreißig Minuten, kostenlos$/ : /^Thirty minutes, free of charge$/);
      expect(t.path.items.slice(2).map(s => [s.title, s.sub, s.body])).toEqual(home.steps.slice(1).map(s => [s.title, s.sub, s.body]));
      expect(t.path.items.map(s => s.number)).toEqual(['01', '02', '03', '04']);
    });

    it('meets mostly in a live video meeting, as the home page says, and comes to the business on request', () => {
      // Owner's decision of 2026-12-18 ("Live überwiegend"); the pages for the places say the same.
      const usual = lang === 'de' ? 'Meistens treffen wir uns per Live-Meeting' : 'Mostly we meet in a live video call';
      expect(t.day.lead?.startsWith(usual)).toBe(true);
      const remote = t.questions.items.find(q => /Ferne|remotely/.test(q.question));
      expect(remote?.answer.startsWith(usual)).toBe(true);
      const home = (lang === 'de' ? firstStepsDe : firstStepsEn).steps[0].body;
      expect(home.startsWith(usual)).toBe(true);
      for (const text of [t.day.lead ?? '', remote?.answer ?? '', home]) {
        expect(text).not.toMatch(/In der Regel komme ich|As a rule I come|^Ich komme in Ihren Betrieb|^I come to your business/);
      }
    });

    it('says after the result that it belongs to the business', () => {
      const note = el.querySelector('#ergebnis .sp-note');
      expect(said(note)).toBe(t.result.note);
      expect(note?.previousElementSibling?.matches('ul')).toBe(true);
    });

    it('writes title, description, canonical address and both language links', () => {
      expect(TestBed.inject(Title).getTitle()).toBe(t.metaTitle);
      expect(TestBed.inject(Meta).getTag('name="description"')?.content).toBe(t.metaDescription);
      expect(document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.getAttribute('href'))
        .toBe(`${SITE_CONFIG.baseUrl}${path}`);
      const alternates = Object.fromEntries(
        Array.from(document.head.querySelectorAll('link[rel="alternate"][hreflang]'))
          .map(l => [l.getAttribute('hreflang'), l.getAttribute('href')]),
      );
      expect(alternates).toEqual({
        de: absoluteUrl('digital-check'),
        en: absoluteUrl('en/digital-check'),
        tr: 'https://softlyx.tr/dijital-check-up/',
        'x-default': absoluteUrl('digital-check'),
      });
    });

    it('describes the service like a service page does, without price and without question markup', () => {
      const json = document.getElementById('page-jsonld')?.textContent ?? '';
      const graph = (JSON.parse(json) as { '@graph': { '@type': string; name?: string; url?: string }[] })['@graph'];
      expect(graph.map(n => n['@type'])).toEqual(['BreadcrumbList', 'Service']);
      expect(graph[1].name).toBe(t.name);
      expect(graph[1].url).toBe(`${SITE_CONFIG.baseUrl}${path}`);
      expect(json).not.toMatch(/FAQPage|Question|"price|"offers/);
    });

    it('names no technology, no price, no amount and never the owner', () => {
      const shown = said(el);
      expect(shown).not.toMatch(/\bKI\b|\bAI\b|künstliche Intelligenz|artificial intelligence/i);
      expect(shown).not.toMatch(/€|\$|£|\bEUR\b|\bEuros?\b|\bpounds?\b/i);
      expect(namesOwner(shown)).toBe(false);
      expect(shown).not.toMatch(/[–—]| - /);
    });

    it('answers the question about the cost without a figure', () => {
      const cost = t.questions.items[0];
      expect(cost.question).toMatch(lang === 'de' ? /kostet/ : /cost/);
      expect(cost.answer).not.toMatch(/\d/);
      expect(cost.answer).toMatch(lang === 'de' ? /im Gespräch, bevor Sie/ : /on our call, before you/);
    });
  });

  it('never reveals a jump target or anything that holds one', () => {
    const el = render('de');
    const labels = new Set(Array.from(el.querySelectorAll('[aria-labelledby]')).map(s => s.getAttribute('aria-labelledby')));
    const targets = Array.from(el.querySelectorAll('[id]')).filter(n => !labels.has(n.id));
    expect(targets.length).toBe(6);
    const revealed = fixture.debugElement.queryAll(By.directive(Reveal)).map(d => d.nativeElement as Element);
    expect(revealed.length).toBeGreaterThan(10);
    for (const target of targets) {
      expect(revealed.some(r => r === target || r.contains(target)), target.id).toBe(false);
    }
  });

  it('carries no inline styles in the markup', () => {
    expect(render('de').querySelectorAll('[style]').length).toBe(0);
  });

  it('removes its structured data when the page is left', () => {
    render('de');
    expect(document.getElementById('page-jsonld')).not.toBeNull();
    fixture.destroy();
    expect(document.getElementById('page-jsonld')).toBeNull();
  });

  it('follows a language switch', () => {
    const el = render('de');
    TestBed.inject(LangService).applyRoute('en', DIGITAL_CHECK_KEY);
    fixture.detectChanges();
    expect(said(el.querySelector('h1'))).toBe(digitalCheckEn.head.title);
    expect(TestBed.inject(Title).getTitle()).toBe(digitalCheckEn.metaTitle);
  });
});

describe('digital check texts', () => {
  it.each([
    ['digital-check.de.ts', digitalCheckDe],
    ['digital-check.en.ts', digitalCheckEn],
  ] as const)('%s follows the text rules and is scanned with the section files', (file, t) => {
    expect(TEXT_SCAN.some(target => target.dir === 'src/app/i18n/sections' && target.extensions.includes('.ts'))).toBe(true);
    expect(checkText(file, JSON.stringify(t), TEXT_RULE_CONFIG)).toEqual([]);
  });

  it.each([
    ['de', digitalCheckDe],
    ['en', digitalCheckEn],
  ] as const)('keeps the %s description short enough for a search result, with the place', (_, t) => {
    expect(t.metaDescription.length).toBeLessThanOrEqual(155);
    expect(t.metaDescription).toContain('Siegburg');
    expect(t.metaTitle).toMatch(/\| Softlyx$/);
  });

  it('has the same structure in both languages', () => {
    const shape = (t: DigitalCheckText) => [
      t.audience.items.length, t.day.items.map(s => s.number), t.result.items.length,
      t.path.items.map(s => s.number), t.questions.items.length,
    ];
    expect(shape(digitalCheckEn)).toEqual(shape(digitalCheckDe));
  });
});

describe('digital check routes', () => {
  const tree = (lang: Lang): Route[] =>
    lang === 'de' ? routes.filter(r => r.path !== 'en') : routes.find(r => r.path === 'en')?.children ?? [];

  it.each(['de', 'en'] as const)('serves %s at /digital-check, guarded and lazy, with the page key', async lang => {
    const route = tree(lang).find(r => r.path === 'digital-check');
    expect(route?.data).toEqual({ lang, pageKey: DIGITAL_CHECK_KEY });
    expect(route?.canActivate?.length).toBe(1);
    expect(await (route?.loadComponent as () => Promise<unknown>)()).toBe(DigitalCheckPage);
  });
});

describe('digital check look', () => {
  it('marks the current step of the way by more than colour: a much stronger line, text kept in place', () => {
    const css = compiledCss('src/app/digital-check-page/digital-check-page.scss');
    const marked = /\.dc-path>\[aria-current=step\]\{([^}]*)\}/.exec(css)?.[1] ?? '';
    expect(marked).toContain('border-top-width:4px');
    expect(marked).toContain('border-top-color:var(--sx-amber)');
    // The text starts 25px below the top of every row: 1px line + 24px, here 4px + 21px.
    expect(marked).toContain('padding-top:21px');
  });
});
