import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { ActivatedRoute, Route, provideRouter } from '@angular/router';
import { By } from '@angular/platform-browser';
import { Meta, Title } from '@angular/platform-browser';
import { SOLUTION_DEMOS, SOLUTION_PROJECT_TYPE, SOLUTION_TEXTS, SolutionPage, SolutionPageText } from './solution-page';
import { LangService } from '../services/lang.service';
import { InquiryService } from '../services/inquiry.service';
import { SITE_CONFIG } from '../config/site.config';
import { Reveal } from '../motion/reveal/reveal';
import { routes } from '../app.routes';
import { PageKey, absoluteUrl } from '../i18n/route-map';
import { Lang } from '../i18n/translations';
import { safetyDe } from '../i18n/sections/safety.de';
import { safetyEn } from '../i18n/sections/safety.en';
import { firstStepsDe } from '../i18n/sections/first-steps.de';
import { firstStepsEn } from '../i18n/sections/first-steps.en';
import { solutionEnquiryDe } from '../i18n/sections/solution-enquiry.de';
import { solutionEnquiryEn } from '../i18n/sections/solution-enquiry.en';
import { TEXT_RULE_CONFIG, TEXT_SCAN, checkText } from '../../testing/text-rules';
import { namesOwner } from '../../testing/owner-name';
import { host } from '../../testing/fixture';

const KEY: PageKey = 'anfrage-assistent';

/** Text of an element with runs of white space folded, as a reader would hear it. */
const said = (el: Element | null): string => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();

/** Every piece of text the page shows, in reading order. */
function allTexts(t: SolutionPageText): string[] {
  const heads = [t.problem, t.tasks, t.steps, t.benefits, t.safety, t.questions, t.contact];
  return [
    t.head.eyebrow, t.head.title, t.head.lead, t.actions.primary, t.actions.secondary,
    ...heads.flatMap(h => [h.eyebrowNumber, h.eyebrow, h.heading, h.lead ?? '']),
    ...t.problem.moments.flatMap(m => [m.time, m.text]), t.problem.cost,
    ...t.tasks.items.flatMap(p => [p.title, p.body]),
    ...t.steps.items.flatMap(s => [s.number, s.title, s.sub, s.body]),
    ...t.benefits.items.flatMap(p => [p.title, p.body]), t.benefits.example.label, t.benefits.example.text,
    ...t.safety.items.flatMap(p => [p.title, p.body]),
    ...t.questions.items.flatMap(q => [q.question, q.answer]),
  ].filter(Boolean);
}

describe('SolutionPage', () => {
  let fixture: ComponentFixture<SolutionPage>;

  const render = (lang: Lang, demos = false): HTMLElement => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { data: { lang, pageKey: KEY } } } },
        { provide: SOLUTION_DEMOS, useValue: demos },
      ],
    });
    TestBed.inject(LangService).applyRoute(lang, KEY);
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

  describe.each([
    ['de', solutionEnquiryDe, '/', '/anfrage-assistent/'],
    ['en', solutionEnquiryEn, '/en', '/en/enquiry-assistant/'],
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
      const inquiry = TestBed.inject(InquiryService);
      inquiry.projectType.set('');
      // With a modifier key the router leaves the click to the browser (new tab), so the
      // test has no navigation to an unrouted address; the page's own handler still runs.
      // The browser's own default (following the link) is stopped as well: jsdom cannot.
      primaries[1].addEventListener('click', event => event.preventDefault());
      primaries[1].dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, button: 0, ctrlKey: true }));
      expect(inquiry.projectType()).toBe(SOLUTION_PROJECT_TYPE);
      expect(SOLUTION_PROJECT_TYPE).toBe('assistant');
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
      const card = el.querySelector('.sp-card');
      expect(card?.textContent?.replace(/\s+/g, ' ').trim().startsWith(`01 ${t.tasks.items[0].title}`)).toBe(true);
    });

    it('keeps real spaces between pieces that sit side by side', () => {
      const step = el.querySelector('#ablauf li');
      const first = t.steps.items[0];
      expect(said(step)).toBe(`${first.number} ${first.title} ${first.sub} ${first.body} ${first.link?.label}`);
      expect(said(el.querySelector('.sol-example'))).toBe(`${t.benefits.example.label} ${t.benefits.example.text}`);
      expect(said(el.querySelector('#alltag li'))).toBe(`${t.problem.moments[0].time} ${t.problem.moments[0].text}`);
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
        de: absoluteUrl('anfrage-assistent'),
        en: absoluteUrl('en/enquiry-assistant'),
        'x-default': absoluteUrl('anfrage-assistent'),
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

    it('never claims that nothing goes out without an okay, since the assistant answers itself', () => {
      // The page says the assistant replies straight away; "nothing goes out without
      // your okay" from the home page would contradict that here.
      const shown = said(el);
      expect(shown).not.toContain((lang === 'de' ? safetyDe : safetyEn).statements[0].title);
      expect(shown).not.toMatch(lang === 'de' ? /nichts geht ohne/i : /nothing goes out without/i);
    });

    it('binds quotes, appointments and promises to the okay in its first safety point', () => {
      const first = t.safety.items[0];
      expect(first.title).toBe(lang === 'de' ? 'Verbindliches nur mit Ihrem Okay' : 'Nothing binding without your say-so');
      expect(first.body).toMatch(lang === 'de' ? /Angebote, Termine und Zusagen gehen erst raus/ : /Quotes, appointments and promises/);
    });

    it('takes its second and third safety point from the home page itself, not as copies', () => {
      const home = lang === 'de' ? safetyDe : safetyEn;
      expect(t.safety.items.length).toBe(3);
      expect(t.safety.items[1]).toBe(home.statements[1]);
      expect(t.safety.items[2]).toBe(home.statements[2]);
    });

    it('starts the way the home page says it starts', () => {
      const home = lang === 'de' ? firstStepsDe : firstStepsEn;
      expect(t.steps.heading).toBe(home.heading);
      expect(t.steps.items.map(s => [s.number, s.title, s.sub])).toEqual(home.steps.map(s => [s.number, s.title, s.sub]));
      expect(t.steps.items.map(s => s.link)).toEqual(home.steps.map(s => s.link));
    });

    it('names a price range after the digital check and a fixed-price quote before the start', () => {
      const cost = t.questions.items.find(q => /kostet|cost/.test(q.question))?.answer ?? '';
      expect(cost).toMatch(lang === 'de' ? /Preisrahmen kennen Sie nach dem Digital-Check/ : /price range after the digital check/);
      expect(cost).toMatch(lang === 'de' ? /Angebot zum Festpreis, mit festem Termin/ : /quote for a fixed price, by a fixed date/);
      expect(t.steps.items[0].body).toMatch(lang === 'de' ? /in welchem Rahmen sich der Preis bewegt/ : /range its price/);
      expect(t.benefits.example.text).not.toMatch(/messen|measure/);
    });

    it('links the first step to the digital check page, under its text, and no other step', () => {
      const steps = Array.from(el.querySelectorAll('#ablauf li'));
      expect(steps.map(li => li.querySelectorAll('a').length)).toEqual([1, 0, 0]);
      const link = steps[0].querySelector('a');
      expect(link?.getAttribute('href')).toBe(lang === 'de' ? '/digital-check' : '/en/digital-check');
      expect(said(link)).toBe(t.steps.items[0].link?.label);
      expect(link?.classList.contains('sx-link')).toBe(true);
      expect(link?.previousElementSibling?.textContent).toBe(t.steps.items[0].body);
    });

    it('names the technology at most once, shows no price and never the owner', () => {
      const shown = said(el);
      expect((shown.match(/\bKI\b|\bAI\b|künstliche Intelligenz|artificial intelligence/gi) ?? []).length).toBeLessThanOrEqual(1);
      expect(shown).not.toMatch(/€|\bEUR\b|\bEuros?\b/i);
      expect(namesOwner(shown)).toBe(false);
      expect(shown).not.toMatch(/[–—]/);
    });
  });

  describe('the demo', () => {
    it('renders nothing of it while the switch is off', () => {
      const el = render('de', false);
      expect(el.querySelector('#demo')).toBeNull();
      expect(el.querySelector('[data-demo-slot]')).toBeNull();
      expect(said(el)).not.toContain(solutionEnquiryDe.demo.heading);
      expect(said(el)).not.toContain(solutionEnquiryDe.demo.lead);
    });

    it('takes the switch from SITE_CONFIG, off until the owner turns it on (change this test with it)', () => {
      // On purpose: unfinished work stays off until the owner switches it on. Whoever
      // turns features.demos on changes this expectation in the same commit, so the
      // switch never flips by accident.
      expect(TestBed.inject(SOLUTION_DEMOS)).toBe(SITE_CONFIG.features.demos);
      expect(SITE_CONFIG.features.demos).toBe(false);
    });

    it('renders its place with heading and lead once the switch is on', () => {
      const el = render('en', true);
      const demo = el.querySelector('section#demo');
      expect(said(demo?.querySelector('h2') ?? null)).toBe(solutionEnquiryEn.demo.heading);
      expect(said(demo)).toContain(solutionEnquiryEn.demo.lead);
      expect(demo?.querySelector('[data-demo-slot]')).not.toBeNull();
      expect(demo?.previousElementSibling?.id).toBe('nutzen');
      expect(demo?.nextElementSibling?.id).toBe('sicherheit');
    });
  });

  it('never reveals a jump target or anything that holds one', () => {
    const el = render('de', true);
    const labels = new Set(Array.from(el.querySelectorAll('[aria-labelledby]')).map(s => s.getAttribute('aria-labelledby')));
    const targets = Array.from(el.querySelectorAll('[id]')).filter(n => !labels.has(n.id));
    expect(targets.length).toBeGreaterThan(5);
    const revealed = fixture.debugElement.queryAll(By.directive(Reveal)).map(d => d.nativeElement as Element);
    expect(revealed.length).toBeGreaterThan(10);
    for (const target of targets) {
      expect(revealed.some(r => r === target || r.contains(target)), target.id).toBe(false);
    }
  });

  it('carries no inline styles in the markup', () => {
    expect(render('de', true).querySelectorAll('[style]').length).toBe(0);
  });

  it('removes its structured data when the page is left', () => {
    render('de');
    expect(document.getElementById('page-jsonld')).not.toBeNull();
    fixture.destroy();
    expect(document.getElementById('page-jsonld')).toBeNull();
  });

  it('follows a language switch', () => {
    const el = render('de');
    TestBed.inject(LangService).applyRoute('en', KEY);
    fixture.detectChanges();
    expect(said(el.querySelector('h1'))).toBe(solutionEnquiryEn.head.title);
    expect(TestBed.inject(Title).getTitle()).toBe(solutionEnquiryEn.metaTitle);
  });

  it('refuses a page key without texts instead of rendering an empty page', () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: ActivatedRoute, useValue: { snapshot: { data: { pageKey: 'legal' } } } }],
    });
    expect(() => TestBed.createComponent(SolutionPage)).toThrow(/no texts for page "legal"/);
  });
});

describe('solution page texts', () => {
  it.each([
    ['solution-enquiry.de.ts', solutionEnquiryDe, safetyDe],
    ['solution-enquiry.en.ts', solutionEnquiryEn, safetyEn],
  ] as const)('%s follows the text rules and is scanned with the section files', (file, t, home) => {
    expect(TEXT_SCAN.some(target => target.dir === 'src/app/i18n/sections' && target.extensions.includes('.ts'))).toBe(true);
    // The safety points taken from the home page are checked with the home page's file.
    const own = { ...t, safety: { ...t.safety, items: t.safety.items.filter(p => !home.statements.some(s => s === p)) } };
    expect(checkText(file, JSON.stringify(own), TEXT_RULE_CONFIG)).toEqual([]);
  });

  it.each([
    ['de', solutionEnquiryDe],
    ['en', solutionEnquiryEn],
  ] as const)('keeps the %s description short enough for a search result, with the place', (_, t) => {
    expect(t.metaDescription.length).toBeLessThanOrEqual(155);
    expect(t.metaDescription).toContain('Siegburg');
    expect(t.metaDescription).not.toMatch(/prüfen und schicken ab|check it and send it/i);
    expect(t.metaTitle).toMatch(/\| Softlyx$/);
  });

  it('marks the example calculation as an example in both languages', () => {
    expect(solutionEnquiryDe.benefits.example.label).toMatch(/Rechenbeispiel/);
    expect(solutionEnquiryDe.benefits.example.text).toMatch(/^Angenommen/);
    expect(solutionEnquiryEn.benefits.example.label).toMatch(/example/i);
    expect(solutionEnquiryEn.benefits.example.text).toMatch(/^Say /);
  });
});

describe('solution page routes', () => {
  const tree = (lang: Lang): Route[] =>
    lang === 'de' ? routes.filter(r => r.path !== 'en') : routes.find(r => r.path === 'en')?.children ?? [];

  it.each([
    ['de', 'anfrage-assistent'],
    ['en', 'enquiry-assistant'],
  ] as const)('serves %s at /%s, guarded and lazy, with the page key', async (lang, slug) => {
    const route = tree(lang).find(r => r.path === slug);
    expect(route?.data).toEqual({ lang, pageKey: KEY });
    expect(route?.canActivate?.length).toBe(1);
    expect(await (route?.loadComponent as () => Promise<unknown>)()).toBe(SolutionPage);
  });

  it('has texts in both languages for every page the template is routed to', async () => {
    for (const lang of ['de', 'en'] as const) {
      for (const route of tree(lang)) {
        if (!route.loadComponent || (await (route.loadComponent as () => Promise<unknown>)()) !== SolutionPage) continue;
        const texts = SOLUTION_TEXTS[route.data?.['pageKey'] as PageKey];
        expect(texts?.de).toBeDefined();
        expect(texts?.en).toBeDefined();
      }
    }
  });
});
