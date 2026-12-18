import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { Route, provideRouter } from '@angular/router';
import { By } from '@angular/platform-browser';
import { Meta, Title } from '@angular/platform-browser';
import { APP_PROJECT_TYPE, SOFTWARE_CARD_TARGETS, SoftwarePage, SoftwarePageText } from './software-page';
import { LangService } from '../services/lang.service';
import { presetState } from '../contact-wizard/form-preset';
import { ContactWizard } from '../contact-wizard/contact-wizard';
import { SITE_CONFIG } from '../config/site.config';
import { Reveal } from '../motion/reveal/reveal';
import { routes } from '../app.routes';
import { ENQUIRY_ASSISTANT_KEY, SOFTWARE_PAGE_KEY, absoluteUrl, urlPathFor } from '../i18n/route-map';
import { Lang } from '../i18n/translations';
import { firstStepsDe } from '../i18n/sections/first-steps.de';
import { firstStepsEn } from '../i18n/sections/first-steps.en';
import { firstCallDe } from '../i18n/sections/first-call.de';
import { firstCallEn } from '../i18n/sections/first-call.en';
import { contactDe } from '../i18n/sections/contact.de';
import { contactEn } from '../i18n/sections/contact.en';
import { referencesStripDe } from '../i18n/sections/references-strip.de';
import { referencesStripEn } from '../i18n/sections/references-strip.en';
import { softwareDe } from '../i18n/sections/software.de';
import { softwareEn } from '../i18n/sections/software.en';
import { softwarePageDe } from '../i18n/sections/software-page.de';
import { softwarePageEn } from '../i18n/sections/software-page.en';
import { TEXT_RULE_CONFIG, TEXT_SCAN, checkText } from '../../testing/text-rules';
import { namesOwner } from '../../testing/owner-name';
import { host } from '../../testing/fixture';
import { expectModifierClickLeavesNothing, linkStates } from '../../testing/link-state';
import { compiledCss, splitMedia } from '../../testing/compiled-css';

/** Text of an element with runs of white space folded, as a reader would hear it. */
const said = (el: Element | null): string => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();

/** Every piece of text the page shows, in reading order. */
function allTexts(t: SoftwarePageText): string[] {
  const heads = [t.cards, t.steps, t.assistants, t.questions, t.contact];
  return [
    t.head.eyebrow, t.head.title, t.head.lead, t.actions.primary, t.actions.secondary,
    ...heads.flatMap(h => [h.eyebrowNumber, h.eyebrow, h.heading, h.lead ?? '']),
    ...t.cards.items.flatMap(c => [c.title, c.body, c.link]),
    ...t.steps.items.flatMap(s => [s.number, s.title, s.sub, s.body]),
    ...t.assistants.paragraphs, t.assistants.link,
    ...t.questions.items.flatMap(q => [q.question, q.answer]),
  ].filter(Boolean);
}

describe('SoftwarePage', () => {
  let fixture: ComponentFixture<SoftwarePage>;

  const render = (lang: Lang): HTMLElement => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    TestBed.inject(LangService).applyRoute(lang, SOFTWARE_PAGE_KEY);
    fixture = TestBed.createComponent(SoftwarePage);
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
    ['de', softwarePageDe, '/', '/software-und-apps/'],
    ['en', softwarePageEn, '/en', '/en/software-and-apps/'],
  ] as const)('in %s', (lang, t, home, path) => {
    const refs = lang === 'de' ? referencesStripDe : referencesStripEn;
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

    it('labels every section by its own heading and gives the jump targets room under the header', () => {
      const sections = Array.from(el.querySelectorAll('section'));
      expect(sections.length).toBe(6);
      for (const section of sections) {
        const heading = el.querySelector(`[id="${section.getAttribute('aria-labelledby')}"]`);
        expect(heading?.matches('h1, h2')).toBe(true);
        expect(section.contains(heading)).toBe(true);
        // A section with an id is a jump target; the page's scroll padding keeps it clear of the header.
        if (section.id) expect(section.classList.contains('sx-section')).toBe(true);
      }
    });

    it('leads every card with a page to that service page, taken from the route map', () => {
      const cards = Array.from(el.querySelectorAll('#bausteine .sw-card'));
      expect(cards.map(c => said(c.querySelector('h3')))).toEqual(t.cards.items.map(c => c.title));
      const pages = t.cards.items.map(c => SOFTWARE_CARD_TARGETS[c.id]);
      expect(pages).toEqual([
        'web-app-entwicklung', null, 'website-erstellen-lassen', 'website-optimierung', 'sorglos-paket',
      ]);
      cards.forEach((card, i) => {
        const links = card.querySelectorAll<HTMLAnchorElement>('a');
        expect(links.length).toBe(1);
        expect(links[0].classList.contains('sx-link')).toBe(true);
        expect(said(links[0])).toBe(t.cards.items[i].link);
        const page = pages[i];
        if (page !== null) expect(links[0].getAttribute('href')).toBe('/' + urlPathFor(page, lang));
      });
    });

    it('sends the app card, which has no page of its own, to the enquiry form with apps preselected', () => {
      const index = t.cards.items.findIndex(c => c.id === 'mobile');
      const link = el.querySelectorAll<HTMLAnchorElement>('#bausteine .sw-card')[index].querySelector('a') as HTMLAnchorElement;
      expect(link.getAttribute('href')).toBe(`${home}#contact`);
      // The preselection travels with the navigation; how the form reads it:
      // contact-wizard.preset.spec.ts.
      expect(linkStates(fixture, '#bausteine .sw-card a')[index]).toEqual(presetState(APP_PROJECT_TYPE));
      expect(APP_PROJECT_TYPE).toBe('mobileApp');
    });

    it('preselects nothing anywhere else, "book a call" included', () => {
      const index = t.cards.items.findIndex(c => c.id === 'mobile');
      const others = linkStates(fixture, 'a[href]').filter(state => state !== undefined);
      expect(others).toEqual([presetState(APP_PROJECT_TYPE)]);
      expect(linkStates(fixture, '#bausteine .sw-card a').filter((_, i) => i !== index).every(s => s === undefined)).toBe(true);
    });

    it('leaves nothing behind in this tab after a click on the app card with a modifier key', async () => {
      // Ctrl-click: the browser opens the form in a new tab. Held in an app-wide service,
      // the preselection stayed here and showed up at the next visit of the form.
      const index = t.cards.items.findIndex(c => c.id === 'mobile');
      await expectModifierClickLeavesNothing(
        fixture, el.querySelectorAll('#bausteine .sw-card')[index].querySelector('a') as HTMLAnchorElement);
      const form = TestBed.createComponent(ContactWizard);
      form.detectChanges();
      expect(form.componentInstance.projectType()).toBe('');
    });

    it('lets both main actions lead to the enquiry form on the home page', () => {
      const primaries = Array.from(el.querySelectorAll<HTMLAnchorElement>('a.sx-btn--solid'));
      expect(primaries.length).toBe(2);
      for (const link of primaries) {
        expect(said(link)).toBe(t.actions.primary);
        expect(link.getAttribute('href')).toBe(`${home}#contact`);
      }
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

    it('links the assistants part to the page of the enquiry assistant', () => {
      const links = Array.from(el.querySelectorAll<HTMLAnchorElement>('#assistenten a'));
      expect(links.length).toBe(1);
      expect(said(links[0])).toBe(t.assistants.link);
      expect(links[0].getAttribute('href')).toBe('/' + urlPathFor(ENQUIRY_ASSISTANT_KEY, lang));
      expect(ENQUIRY_ASSISTANT_KEY).toBe('anfrage-assistent');
    });

    it('names only the references the home page names, in its words', () => {
      const items = Array.from(el.querySelectorAll('.sw-refs li')).map(said);
      expect(items).toEqual(refs.items.map(r => `${r.name} ${r.detail}`));
      expect(said(el.querySelector('.sw-refs__label'))).toBe(refs.caption);
    });

    it('asks three to five questions with native details and summary, the first one open', () => {
      const items = Array.from(el.querySelectorAll('details'));
      expect(items.map(item => item.open)).toEqual(items.map((_, i) => i === 0));
      expect(items.length).toBe(t.questions.items.length);
      expect(items.length).toBeGreaterThanOrEqual(3);
      expect(items.length).toBeLessThanOrEqual(5);
      items.forEach((item, i) => {
        expect(said(item.querySelector('summary h3'))).toBe(t.questions.items[i].question);
        expect(said(item.querySelector('summary + p'))).toBe(t.questions.items[i].answer);
      });
    });

    it('keeps real spaces between pieces that sit side by side', () => {
      const step = el.querySelector('#ablauf li');
      const first = t.steps.items[0];
      expect(said(step)).toBe(`${first.number} ${first.title} ${first.sub} ${first.body}`);
      const card = t.cards.items[0];
      expect(said(el.querySelector('#bausteine li'))).toBe(`01 ${card.title} ${card.body} ${card.link}`);
    });

    it('writes title, a description of at most 155 characters with the place, canonical address and language links', () => {
      expect(TestBed.inject(Title).getTitle()).toBe(t.metaTitle);
      expect(TestBed.inject(Meta).getTag('name="description"')?.content).toBe(t.metaDescription);
      expect(t.metaDescription.length).toBeLessThanOrEqual(155);
      expect(t.metaDescription).toContain('Siegburg');
      expect(document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.getAttribute('href'))
        .toBe(`${SITE_CONFIG.baseUrl}${path}`);
      const alternates = Object.fromEntries(
        Array.from(document.head.querySelectorAll('link[rel="alternate"][hreflang]'))
          .map(l => [l.getAttribute('hreflang'), l.getAttribute('href')]),
      );
      expect(alternates).toEqual({
        de: absoluteUrl('software-und-apps'),
        en: absoluteUrl('en/software-and-apps'),
        tr: 'https://softlyx.tr/yazilim-ve-uygulamalar/',
        'x-default': absoluteUrl('software-und-apps'),
      });
    });

    it('describes the page as a service with its building blocks as a catalogue, without prices', () => {
      const json = document.getElementById('page-jsonld')?.textContent ?? '';
      type Offer = { itemOffered: { name: string; url?: string } };
      type Node = { '@type': string; name?: string; url?: string; hasOfferCatalog?: { itemListElement: Offer[] } };
      const graph = (JSON.parse(json) as { '@graph': Node[] })['@graph'];
      expect(graph.map(n => n['@type'])).toEqual(['BreadcrumbList', 'Service']);
      expect(graph[1].name).toBe(t.name);
      expect(graph[1].url).toBe(`${SITE_CONFIG.baseUrl}${path}`);
      const offered = graph[1].hasOfferCatalog?.itemListElement.map(o => o.itemOffered) ?? [];
      expect(offered.map(o => o.name)).toEqual(t.cards.items.map(c => c.title));
      expect(offered.map(o => o.url)).toEqual(t.cards.items.map(c => {
        const page = SOFTWARE_CARD_TARGETS[c.id];
        return page === null ? undefined : absoluteUrl(urlPathFor(page, lang) ?? '');
      }));
      expect(json).not.toMatch(/FAQPage|Question|"price/);
    });

    it('runs a project the way the home page says it starts, after a first conversation', () => {
      const homeSteps = lang === 'de' ? firstStepsDe : firstStepsEn;
      expect(t.steps.items.slice(1).map(s => [s.title, s.sub, s.body, s.link]))
        .toEqual(homeSteps.steps.map(s => [s.title, s.sub, s.body, s.link]));
      expect(t.steps.items.map(s => s.number)).toEqual(['01', '02', '03', '04']);
      // The free call is the shared first step of every sub-page: title and line from its own file.
      const call = lang === 'de' ? firstCallDe : firstCallEn;
      expect([t.steps.items[0].title, t.steps.items[0].sub]).toEqual([call.title, call.sub]);
    });

    it('links the digital check step to its page, with the link the home page has there', () => {
      const steps = Array.from(el.querySelectorAll('#ablauf li'));
      expect(steps.map(li => li.querySelectorAll('a').length)).toEqual([0, 1, 0, 0]);
      const link = steps[1].querySelector('a');
      expect(link?.getAttribute('href')).toBe(lang === 'de' ? '/digital-check' : '/en/digital-check');
      expect(said(link)).toBe((lang === 'de' ? firstStepsDe : firstStepsEn).steps[0].link?.label);
      expect(link?.classList.contains('sx-link')).toBe(true);
    });

    it('promises after the free call what the home page promises, and leaves prices to the digital check', () => {
      expect(t.contact.lead?.endsWith((lang === 'de' ? contactDe : contactEn).lead.split('. ')[1])).toBe(true);
      const cost = t.questions.items.find(q => /kostet|cost/.test(q.question))?.answer ?? '';
      expect(cost).toMatch(lang === 'de' ? /Preisrahmen kennen Sie nach dem Digital-Check/ : /price range after the digital check/);
      expect(cost).toMatch(lang === 'de' ? /Angebot zum Festpreis, mit festem Termin/ : /quote for a fixed price, by a fixed date/);
    });

    it('takes the building blocks the home page names, with the same titles', () => {
      const homeCards = (lang === 'de' ? softwareDe : softwareEn).cards.map(c => c.title);
      expect(t.cards.items.slice(0, 3).map(c => c.title)).toEqual(homeCards);
    });

    it('never names the technology, shows no price and never the owner', () => {
      const shown = said(el);
      expect(shown).not.toMatch(/\bKI\b|\bAI\b|künstliche Intelligenz|artificial intelligence/i);
      expect(shown).not.toMatch(/€|\bEUR\b|\bEuros?\b|\d+\s?(Euro|EUR)/i);
      expect(namesOwner(shown)).toBe(false);
      expect(shown).not.toMatch(/[–—]| - /);
    });
  });

  it('never reveals a jump target or anything that holds one', () => {
    const el = render('de');
    const labels = new Set(Array.from(el.querySelectorAll('[aria-labelledby]')).map(s => s.getAttribute('aria-labelledby')));
    const targets = Array.from(el.querySelectorAll('[id]')).filter(n => !labels.has(n.id));
    expect(targets.length).toBe(5);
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

  it('follows a language switch, links included', () => {
    const el = render('de');
    TestBed.inject(LangService).applyRoute('en', SOFTWARE_PAGE_KEY);
    fixture.detectChanges();
    expect(said(el.querySelector('h1'))).toBe(softwarePageEn.head.title);
    expect(TestBed.inject(Title).getTitle()).toBe(softwarePageEn.metaTitle);
    expect(el.querySelector('#bausteine a')?.getAttribute('href')).toBe('/en/web-app-development');
  });
});

describe('software page texts', () => {
  it.each([
    ['software-page.de.ts', softwarePageDe],
    ['software-page.en.ts', softwarePageEn],
  ] as const)('%s follows the text rules and is scanned with the section files', (file, t) => {
    expect(TEXT_SCAN.some(target => target.dir === 'src/app/i18n/sections' && target.extensions.includes('.ts'))).toBe(true);
    expect(checkText(file, JSON.stringify(t), TEXT_RULE_CONFIG)).toEqual([]);
  });

  it('has the same building blocks in the same order in both languages', () => {
    expect(softwarePageEn.cards.items.map(c => c.id)).toEqual(softwarePageDe.cards.items.map(c => c.id));
    expect(softwarePageDe.cards.items.map(c => c.id)).toEqual(Object.keys(SOFTWARE_CARD_TARGETS));
  });
});

describe('software page look', () => {
  it('lets the last card fill its row where three columns would leave a place empty', () => {
    const wide = splitMedia(compiledCss('src/app/software-page/software-page.scss'), 'min-width: 1000px').inside;
    expect(wide).toContain('.sw-cards>li:last-child:nth-child(3n+2){grid-column:span 2}');
    expect(wide).toContain('.sw-cards>li:last-child:nth-child(3n+1){grid-column:span 3}');
    expect(softwarePageDe.cards.items.length % 3).toBe(2);
  });
});

describe('software page routes', () => {
  const tree = (lang: Lang): Route[] =>
    lang === 'de' ? routes.filter(r => r.path !== 'en') : routes.find(r => r.path === 'en')?.children ?? [];

  it.each([
    ['de', 'software-und-apps'],
    ['en', 'software-and-apps'],
  ] as const)('serves %s at /%s, guarded and lazy, with the page key', async (lang, slug) => {
    const route = tree(lang).find(r => r.path === slug);
    expect(route?.data).toEqual({ lang, pageKey: SOFTWARE_PAGE_KEY });
    expect(route?.canActivate?.length).toBe(1);
    expect(await (route?.loadComponent as () => Promise<unknown>)()).toBe(SoftwarePage);
  });

  it('comes before the catch-all of each language', () => {
    for (const lang of ['de', 'en'] as const) {
      const paths = tree(lang).map(r => r.path);
      expect(paths.indexOf(lang === 'de' ? 'software-und-apps' : 'software-and-apps')).toBeLessThan(paths.indexOf('**'));
    }
  });
});
