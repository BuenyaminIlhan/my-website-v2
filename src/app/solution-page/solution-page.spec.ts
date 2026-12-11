import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { By } from '@angular/platform-browser';
import { Meta, Title } from '@angular/platform-browser';
import { SOLUTION_DEMOS, SOLUTION_PROJECT_TYPE, SolutionPage } from './solution-page';
import { LangService } from '../services/lang.service';
import { presetState } from '../contact-wizard/form-preset';
import { ContactWizard } from '../contact-wizard/contact-wizard';
import { SITE_CONFIG } from '../config/site.config';
import { Reveal } from '../motion/reveal/reveal';
import { PageKey, absoluteUrl } from '../i18n/route-map';
import { Lang } from '../i18n/translations';
import { solutionEnquiryDe } from '../i18n/sections/solution-enquiry.de';
import { solutionEnquiryEn } from '../i18n/sections/solution-enquiry.en';
import { namesOwner } from '../../testing/owner-name';
import { host } from '../../testing/fixture';
import { expectModifierClickLeavesNothing, linkStates } from '../../testing/link-state';
import { SOLUTION_PAGE_CASES, SOLUTION_PAGE_ROWS, allTexts, said } from '../../testing/solution-pages';
import { compiledCss } from '../../testing/compiled-css';

const KEY: PageKey = 'anfrage-assistent';

describe('SolutionPage', () => {
  let fixture: ComponentFixture<SolutionPage>;

  /** The page holds a @defer block (the example screens), so its template is resolved asynchronously first. */
  const render = async (lang: Lang, demos = false, key: PageKey = KEY): Promise<HTMLElement> => {
    TestBed.configureTestingModule({
      imports: [SolutionPage],
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { data: { lang, pageKey: key } } } },
        { provide: SOLUTION_DEMOS, useValue: demos },
      ],
    });
    await TestBed.compileComponents();
    TestBed.inject(LangService).applyRoute(lang, key);
    fixture = TestBed.createComponent(SolutionPage);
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

  describe.each(SOLUTION_PAGE_ROWS)('%s in %s', (key, lang, page) => {
    const t = page.texts[lang];
    const home = lang === 'de' ? '/' : '/en';
    const path = lang === 'de' ? `/${page.slugs.de}/` : `/en/${page.slugs.en}/`;
    let el: HTMLElement;
    beforeEach(async () => { el = await render(lang, false, key); });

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

    it('labels every section by its own heading', () => {
      for (const section of Array.from(el.querySelectorAll('section'))) {
        const heading = el.querySelector(`[id="${section.getAttribute('aria-labelledby')}"]`);
        expect(heading?.matches('h1, h2')).toBe(true);
        expect(section.contains(heading)).toBe(true);
      }
    });

    it('lets both main actions lead to the enquiry form on the home page and preselect the assistant', () => {
      const primaries = Array.from(el.querySelectorAll<HTMLAnchorElement>('a.sx-btn--solid'));
      expect(primaries.length).toBe(2);
      for (const link of primaries) {
        expect(said(link)).toBe(t.actions.primary);
        expect(link.getAttribute('href')).toBe(`${home}#contact`);
      }
      // The preselection travels with the navigation; how the form reads it:
      // contact-wizard.preset.spec.ts.
      expect(linkStates(fixture, 'a.sx-btn--solid')).toEqual([presetState(SOLUTION_PROJECT_TYPE), presetState(SOLUTION_PROJECT_TYPE)]);
      expect(SOLUTION_PROJECT_TYPE).toBe('assistant');
    });

    it('leaves nothing behind in this tab after a click on the main action with a modifier key', async () => {
      await expectModifierClickLeavesNothing(fixture, el.querySelectorAll<HTMLAnchorElement>('a.sx-btn--solid')[1]);
      const form = TestBed.createComponent(ContactWizard);
      form.detectChanges();
      expect(form.componentInstance.projectType()).toBe('');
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

    it('keeps the number of a task card apart from its title', () => {
      // The number is hidden from screen readers, but search engines and copy and paste
      // read the plain text: "01Er antwortet sofort" would run two words together.
      const cards = Array.from(el.querySelectorAll('.sp-card'));
      expect(cards.length).toBe(t.tasks.items.length);
      cards.forEach((card, i) => expect(said(card)).toBe(`0${i + 1} ${t.tasks.items[i].title} ${t.tasks.items[i].body}`));
    });

    it('keeps real spaces between pieces that sit side by side', () => {
      const [first, check] = t.steps.items;
      const steps = el.querySelectorAll('#ablauf li');
      expect(said(steps[0])).toBe(`${first.number} ${first.title} ${first.sub} ${first.body}`);
      expect(said(steps[1])).toBe(`${check.number} ${check.title} ${check.sub} ${check.body} ${check.link?.label}`);
      Array.from(el.querySelectorAll('#alltag li')).forEach((li, i) =>
        expect(said(li)).toBe(`${t.problem.moments[i].time} ${t.problem.moments[i].text}`));
      const points = [...t.benefits.items, ...t.safety.items];
      Array.from(el.querySelectorAll('#nutzen li, #sicherheit li')).forEach((li, i) =>
        expect(said(li)).toBe(`${points[i].title} ${points[i].body}`));
      const example = t.benefits.example;
      expect(said(el.querySelector('.sol-example'))).toBe(example ? `${example.label} ${example.text}` : '');
    });

    it('shows the example calculation only where the page has one', () => {
      expect(el.querySelectorAll('.sol-example').length).toBe(t.benefits.example ? 1 : 0);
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
        de: absoluteUrl(page.slugs.de),
        en: absoluteUrl(`en/${page.slugs.en}`),
        'x-default': absoluteUrl(page.slugs.de),
      });
    });

    it('describes the service like a service page does, without price and without question markup', () => {
      const json = document.getElementById('page-jsonld')?.textContent ?? '';
      const graph = (JSON.parse(json) as { '@graph': { '@type': string; name?: string; url?: string; description?: string }[] })['@graph'];
      expect(graph.map(n => n['@type'])).toEqual(['BreadcrumbList', 'Service']);
      expect(graph[1].name).toBe(t.name);
      expect(graph[1].description).toBe(t.metaDescription);
      expect(graph[1].url).toBe(`${SITE_CONFIG.baseUrl}${path}`);
      expect(json).toContain(`"name":"${t.name}","item":"${SITE_CONFIG.baseUrl}${path}"`);
      expect(json).not.toMatch(/FAQPage|Question|"price|"offers/);
    });

    it('starts the way with the free call and links the digital check step, under its text, and no other', () => {
      const steps = Array.from(el.querySelectorAll('#ablauf li'));
      expect(steps.map(li => li.querySelectorAll('a').length)).toEqual([0, 1, 0, 0]);
      const link = steps[1].querySelector('a');
      expect(link?.getAttribute('href')).toBe(lang === 'de' ? '/digital-check' : '/en/digital-check');
      expect(said(link)).toBe(t.steps.items[1].link?.label);
      expect(link?.classList.contains('sx-link')).toBe(true);
      expect(link?.previousElementSibling?.textContent).toBe(t.steps.items[1].body);
    });

    it('names the technology at most once, shows no price and never the owner', () => {
      const shown = said(el);
      expect((shown.match(/\bKI\b|\bAI\b|künstliche Intelligenz|artificial intelligence/gi) ?? []).length).toBeLessThanOrEqual(1);
      expect(shown).not.toMatch(/€|\bEUR\b|\bEuros?\b/i);
      expect(namesOwner(shown)).toBe(false);
      expect(shown).not.toMatch(/[–—]| - /);
    });

    it('leaves no trace of the demo while the switch is off', () => {
      expect(el.querySelector('#demo')).toBeNull();
      expect(el.querySelector('[data-demo-slot]')).toBeNull();
      expect(said(el)).not.toContain(t.demo.heading);
      expect(said(el)).not.toContain(t.demo.lead);
      expect(said(el)).not.toContain(t.demo.eyebrow);
    });
  });

  describe('the demo', () => {
    it('takes the switch from SITE_CONFIG, off until the owner turns it on (change this test with it)', () => {
      // On purpose: unfinished work stays off until the owner switches it on. Whoever
      // turns features.demos on changes this expectation in the same commit, so the
      // switch never flips by accident.
      expect(TestBed.inject(SOLUTION_DEMOS)).toBe(SITE_CONFIG.features.demos);
      expect(SITE_CONFIG.features.demos).toBe(false);
    });

    it.each(SOLUTION_PAGE_CASES.map(c => [c.key, c] as const))('renders its place on %s once the switch is on', async (key, page) => {
      const el = await render('en', true, key);
      const demo = el.querySelector('section#demo');
      expect(said(demo?.querySelector('h2') ?? null)).toBe(page.texts.en.demo.heading);
      expect(said(demo)).toContain(page.texts.en.demo.lead);
      expect(demo?.querySelector('[data-demo-slot]')).not.toBeNull();
      expect(demo?.previousElementSibling?.id).toBe('nutzen');
      expect(demo?.nextElementSibling?.id).toBe('sicherheit');
    });
  });

  it('never reveals a jump target or anything that holds one', async () => {
    const el = await render('de', true);
    const labels = new Set(Array.from(el.querySelectorAll('[aria-labelledby]')).map(s => s.getAttribute('aria-labelledby')));
    const targets = Array.from(el.querySelectorAll('[id]')).filter(n => !labels.has(n.id));
    expect(targets.length).toBeGreaterThan(5);
    const revealed = fixture.debugElement.queryAll(By.directive(Reveal)).map(d => d.nativeElement as Element);
    expect(revealed.length).toBeGreaterThan(10);
    for (const target of targets) {
      expect(revealed.some(r => r === target || r.contains(target)), target.id).toBe(false);
    }
  });

  it('carries no inline styles in the markup', async () => {
    expect((await render('de', true)).querySelectorAll('[style]').length).toBe(0);
  });

  it('removes its structured data when the page is left', async () => {
    await render('de');
    expect(document.getElementById('page-jsonld')).not.toBeNull();
    fixture.destroy();
    expect(document.getElementById('page-jsonld')).toBeNull();
  });

  it('follows a language switch', async () => {
    const el = await render('de');
    TestBed.inject(LangService).applyRoute('en', KEY);
    fixture.detectChanges();
    expect(said(el.querySelector('h1'))).toBe(solutionEnquiryEn.head.title);
    expect(TestBed.inject(Title).getTitle()).toBe(solutionEnquiryEn.metaTitle);
    expect(solutionEnquiryDe.head.title).not.toBe(solutionEnquiryEn.head.title);
  });

  it('refuses a page key without texts instead of rendering an empty page', async () => {
    TestBed.configureTestingModule({
      imports: [SolutionPage],
      providers: [provideRouter([]), { provide: ActivatedRoute, useValue: { snapshot: { data: { pageKey: 'legal' } } } }],
    });
    await TestBed.compileComponents();
    expect(() => TestBed.createComponent(SolutionPage)).toThrow(/no texts for page "legal"/);
  });
});

describe('solution page look', () => {
  it('sets its four steps two by two, then all four in one row: never three with one left alone', () => {
    const css = compiledCss('src/app/solution-page/solution-page.scss');
    const columns = [...css.matchAll(/\.sol-steps\{grid-template-columns:repeat\((\d+),/g)].map(match => Number(match[1]));
    expect(columns).toEqual([2, 4]);
    expect(css).toMatch(/@media\(min-width: ?1000px\)\{\.sol-steps\{grid-template-columns:repeat\(4,/);
    expect(SOLUTION_PAGE_CASES.every(page => page.texts.de.steps.items.length === 4 && page.texts.en.steps.items.length === 4)).toBe(true);
  });
});
