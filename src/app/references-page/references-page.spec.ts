import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { Route, provideRouter } from '@angular/router';
import { By } from '@angular/platform-browser';
import { Meta, Title } from '@angular/platform-browser';
import { REFERENCE_DEVICES, ReferencesPage, ReferencesPageText } from './references-page';
import { LangService } from '../services/lang.service';
import { ContactWizard } from '../contact-wizard/contact-wizard';
import { SITE_CONFIG } from '../config/site.config';
import { Reveal } from '../motion/reveal/reveal';
import { routes } from '../app.routes';
import { REFERENCES_PAGE_KEY, absoluteUrl } from '../i18n/route-map';
import { Lang } from '../i18n/translations';
import { referencesStripDe } from '../i18n/sections/references-strip.de';
import { referencesStripEn } from '../i18n/sections/references-strip.en';
import { referencesPageDe } from '../i18n/sections/references-page.de';
import { referencesPageEn } from '../i18n/sections/references-page.en';
import { TEXT_RULE_CONFIG, TEXT_SCAN, checkText } from '../../testing/text-rules';
import { namesOwner } from '../../testing/owner-name';
import { expectModifierClickLeavesNothing, linkStates } from '../../testing/link-state';
import { host } from '../../testing/fixture';
import { compiledCss, splitMedia } from '../../testing/compiled-css';

const REVIEW_URL = 'https://g.page/r/example/review';
const SCSS = 'src/app/references-page/references-page.scss';

/** Text of an element with runs of white space folded, as a reader would hear it. */
const said = (el: Element | null): string => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();

/** Every piece of text the page shows with the reviews off, in reading order. */
function allTexts(t: ReferencesPageText): string[] {
  return [
    t.head.eyebrow, t.head.title, t.head.lead, t.actions.primary, t.actions.secondary,
    t.projects.eyebrowNumber, t.projects.eyebrow, t.projects.heading, t.projects.lead ?? '',
    ...t.projects.items.flatMap(p => [p.name, p.kind, p.note, ...p.facts.flatMap(f => [f.label, f.text])]),
    t.contact.eyebrowNumber, t.contact.eyebrow, t.contact.heading, t.contact.lead ?? '',
  ].filter(Boolean);
}

describe('ReferencesPage', () => {
  let fixture: ComponentFixture<ReferencesPage>;

  const render = (lang: Lang): HTMLElement => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    TestBed.inject(LangService).applyRoute(lang, REFERENCES_PAGE_KEY);
    fixture = TestBed.createComponent(ReferencesPage);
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
    ['de', referencesPageDe, referencesStripDe, { home: '/', path: '/referenzen/' }],
    ['en', referencesPageEn, referencesStripEn, { home: '/en', path: '/en/projects/' }],
  ] as const)('in %s', (lang, t, strip, { home, path }) => {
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
      expect(levels).toEqual([1, 2, 3, 3, 2]);
    });

    it('labels every section by its own heading', () => {
      const sections = Array.from(el.querySelectorAll('section'));
      expect(sections.length).toBe(3);
      for (const section of sections) {
        const heading = el.querySelector(`[id="${section.getAttribute('aria-labelledby')}"]`);
        expect(heading?.matches('h1, h2')).toBe(true);
        expect(section.contains(heading)).toBe(true);
        // A section with an id is a jump target; the page's scroll padding keeps it clear of the header.
        if (section.id) expect(section.classList.contains('sx-section')).toBe(true);
      }
    });

    it('shows exactly the two projects the home page names, in its words, as a list', () => {
      const cards = Array.from(el.querySelectorAll('ul.rf-list > li'));
      expect(cards.map(c => said(c.querySelector('h3')))).toEqual(['Zephir', 'HausVio']);
      expect(cards.map(c => said(c.querySelector('.rf-project__kind')))).toEqual(strip.items.map(i => i.detail));
      expect(strip.items.map(i => i.name)).toEqual(['Zephir', 'HausVio']);
      expect(t.projects.items.length).toBe(2);
    });

    it('tells of each project what it is, for whom, what it solves and what was built', () => {
      for (const [i, card] of Array.from(el.querySelectorAll('ul.rf-list > li')).entries()) {
        const terms = Array.from(card.querySelectorAll('dl dt')).map(said);
        expect(terms).toEqual(t.projects.items[i].facts.map(f => f.label));
        expect(terms.length).toBe(4);
        expect(Array.from(card.querySelectorAll('dl dd')).map(said)).toEqual(t.projects.items[i].facts.map(f => f.text));
      }
    });

    it('gives every picture its size, an own description of what it shows and lazy loading', () => {
      const images = Array.from(el.querySelectorAll('img'));
      expect(images.length).toBe(6);
      const alts = images.map(img => img.getAttribute('alt') ?? '');
      expect(new Set(alts).size).toBe(6);
      for (const alt of alts) expect(alt.length).toBeGreaterThan(20);
      expect(alts).toEqual(t.projects.items.flatMap(p => [p.alt.laptop, p.alt.tablet, p.alt.phone]));
      const sources = t.projects.items.flatMap(p => REFERENCE_DEVICES[p.id]);
      images.forEach((img, i) => {
        expect(img.getAttribute('width')).toBe(String(sources[i].width));
        expect(img.getAttribute('height')).toBe(String(sources[i].height));
        expect(img.getAttribute('src')).toBe(sources[i].src);
        // The first project starts below the fold, so no picture is the first thing seen.
        expect(img.getAttribute('loading')).toBe('lazy');
      });
    });

    it('builds three devices per project, the laptop with its foot, and marks the projects that have a phone', () => {
      const devices = Array.from(el.querySelectorAll('.rf-devices'));
      expect(devices.length).toBe(2);
      for (const group of devices) {
        expect(Array.from(group.querySelectorAll('.rf-device')).map(d => d.className.split(' ')[1]))
          .toEqual(['rf-device--laptop', 'rf-device--tablet', 'rf-device--phone']);
        expect(group.querySelectorAll('.rf-laptop-base').length).toBe(1);
        expect(group.classList.contains('rf-devices--phone')).toBe(true);
      }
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

    it('sends "book a call" to the form with nothing preselected', async () => {
      // A preselection travels with the navigation ([state]); this page hands none on.
      expect(linkStates(fixture, 'a').every(state => state === undefined)).toBe(true);
      await expectModifierClickLeavesNothing(fixture, el.querySelector<HTMLAnchorElement>('a.sx-btn--solid') as HTMLAnchorElement);
      const form = TestBed.createComponent(ContactWizard);
      form.detectChanges();
      expect(form.componentInstance.projectType()).toBe('');
    });

    it('keeps real spaces between pieces that sit side by side', () => {
      const first = t.projects.items[0];
      const facts = first.facts.map(f => `${f.label} ${f.text}`).join(' ');
      expect(said(el.querySelector('ul.rf-list > li')))
        .toBe(`01 ${first.name} ${first.kind} ${first.note} ${facts}`);
    });

    it('writes title, a description of at most 155 characters, canonical address and language links', () => {
      expect(TestBed.inject(Title).getTitle()).toBe(t.metaTitle);
      expect(TestBed.inject(Meta).getTag('name="description"')?.content).toBe(t.metaDescription);
      expect(t.metaDescription.length).toBeLessThanOrEqual(155);
      expect(t.metaDescription.length).toBeGreaterThan(60);
      expect(document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.getAttribute('href'))
        .toBe(`${SITE_CONFIG.baseUrl}${path}`);
      const alternates = Object.fromEntries(
        Array.from(document.head.querySelectorAll('link[rel="alternate"][hreflang]'))
          .map(l => [l.getAttribute('hreflang'), l.getAttribute('href')]),
      );
      expect(alternates).toEqual({
        de: absoluteUrl('referenzen'),
        en: absoluteUrl('en/projects'),
        tr: 'https://softlyx.tr/referanslar/',
        'x-default': absoluteUrl('referenzen'),
      });
    });

    it('describes the page as a breadcrumb and a plain list of the two projects, without ratings', () => {
      const json = document.getElementById('page-jsonld')?.textContent ?? '';
      type Item = { position: number; item: { name: string; description: string } };
      type Node = { '@type': string; url?: string; itemListElement: Item[] };
      const graph = (JSON.parse(json) as { '@graph': Node[] })['@graph'];
      expect(graph.map(n => n['@type'])).toEqual(['BreadcrumbList', 'ItemList']);
      expect(graph[1].url).toBe(`${SITE_CONFIG.baseUrl}${path}`);
      expect(graph[1].itemListElement.map(i => i.position)).toEqual([1, 2]);
      expect(graph[1].itemListElement.map(i => i.item.name)).toEqual(['Zephir', 'HausVio']);
      expect(graph[1].itemListElement.map(i => i.item.description)).toEqual(strip.items.map(i => i.detail));
      expect(json).not.toMatch(/Review|Rating|ratingValue|reviewCount|aggregate|"price/i);
    });

    it('leaves the invitation to a review out completely while no address is configured', () => {
      expect(SITE_CONFIG.googleReviewUrl).toBe('');
      expect(el.querySelector('#bewertungen')).toBeNull();
      expect(el.querySelectorAll('section').length).toBe(3);
      expect(el.innerHTML).not.toMatch(/bewertung|review|google|bewerten/i);
      expect(said(el)).not.toContain(t.reviews.heading);
      expect(said(el)).not.toContain(t.reviews.empty);
      expect(document.getElementById('page-jsonld')?.textContent).not.toMatch(/review|rating/i);
    });

    it('never names the technology, shows no price and never the owner', () => {
      const shown = said(el);
      expect(shown).not.toMatch(/\bKI\b|\bAI\b|künstliche Intelligenz|artificial intelligence/i);
      expect(shown).not.toMatch(/€|\bEUR\b|\bEuros?\b|\d+\s?(Euro|EUR)/i);
      expect(namesOwner(shown)).toBe(false);
      expect(shown).not.toMatch(/[–—]| - /);
      expect(shown).not.toMatch(/Badeo|Mohallik|Dachplaner/i);
    });
  });

  describe('with a review address configured', () => {
    let el: HTMLElement;
    beforeEach(() => {
      el = render('de');
      fixture.componentInstance.reviewUrl.set(REVIEW_URL);
      fixture.detectChanges();
    });

    it('takes its address from the site config', () => {
      // The wiring, not the value: the config gains a real address the day the profile exists.
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({ providers: [provideRouter([])] });
      const fresh = TestBed.createComponent(ReferencesPage);
      expect(fresh.componentInstance.reviewUrl()).toBe(SITE_CONFIG.googleReviewUrl);
    });

    it('shows the invitation between the projects and the contact part, with its own heading', () => {
      const sections = Array.from(el.querySelectorAll('section')).map(s => s.id);
      expect(sections).toEqual(['', 'projekte', 'bewertungen', 'kontakt']);
      const levels = Array.from(el.querySelectorAll('h1, h2, h3')).map(h => Number(h.tagName[1]));
      expect(levels).toEqual([1, 2, 3, 3, 2, 2]);
      expect(said(el.querySelector('#h-bewertungen'))).toBe(referencesPageDe.reviews.heading);
      expect(said(el.querySelector('#bewertungen'))).toContain(referencesPageDe.reviews.empty);
    });

    it('links to the review address in a new tab and numbers the contact part on', () => {
      const link = el.querySelector<HTMLAnchorElement>('#bewertungen a') as HTMLAnchorElement;
      expect(link.getAttribute('href')).toBe(REVIEW_URL);
      expect(link.getAttribute('target')).toBe('_blank');
      expect(link.getAttribute('rel')).toBe('noopener');
      expect(said(link)).toBe(referencesPageDe.reviews.cta);
      expect(said(el.querySelector('#kontakt .sx-eyebrow__num'))).toBe('03');
    });

    it('draws no star, no rating and no count', () => {
      const block = el.querySelector('#bewertungen') as HTMLElement;
      expect(block.querySelectorAll('[class*="star"], [class*="rating"], svg')).toHaveLength(0);
      expect(said(block)).not.toMatch(/★|☆|\d+[.,]?\d*\s*\/\s*5|Sterne|stars/i);
      expect(document.getElementById('page-jsonld')?.textContent).not.toMatch(/review|rating/i);
    });

    it('keeps jump targets free of reveals, the review part included', () => {
      const revealed = fixture.debugElement.queryAll(By.directive(Reveal)).map(d => d.nativeElement as Element);
      for (const target of Array.from(el.querySelectorAll('section[id]'))) {
        expect(revealed.some(r => r === target || r.contains(target)), target.id).toBe(false);
      }
    });
  });

  it('never reveals a jump target or anything that holds one', () => {
    const el = render('de');
    const labels = new Set(Array.from(el.querySelectorAll('[aria-labelledby]')).map(s => s.getAttribute('aria-labelledby')));
    const targets = Array.from(el.querySelectorAll('[id]')).filter(n => !labels.has(n.id));
    expect(targets.map(n => n.id)).toEqual(['projekte', 'kontakt']);
    const revealed = fixture.debugElement.queryAll(By.directive(Reveal)).map(d => d.nativeElement as Element);
    expect(revealed.length).toBeGreaterThan(3);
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

  it('follows a language switch, links and pictures included', () => {
    const el = render('de');
    TestBed.inject(LangService).applyRoute('en', REFERENCES_PAGE_KEY);
    fixture.detectChanges();
    expect(said(el.querySelector('h1'))).toBe(referencesPageEn.head.title);
    expect(TestBed.inject(Title).getTitle()).toBe(referencesPageEn.metaTitle);
    expect(el.querySelector('a.sx-btn--solid')?.getAttribute('href')).toBe('/en#contact');
    expect(el.querySelector('img')?.getAttribute('alt')).toBe(referencesPageEn.projects.items[0].alt.laptop);
  });
});

describe('references page texts', () => {
  it.each([
    ['references-page.de.ts', referencesPageDe],
    ['references-page.en.ts', referencesPageEn],
  ] as const)('%s follows the text rules and is scanned with the section files', (file, t) => {
    expect(TEXT_SCAN.some(target => target.dir === 'src/app/i18n/sections' && target.extensions.includes('.ts'))).toBe(true);
    expect(checkText(file, JSON.stringify(t), TEXT_RULE_CONFIG)).toEqual([]);
  });

  it('names the same projects in the same order in both languages, each with all three pictures described', () => {
    expect(referencesPageEn.projects.items.map(p => p.id)).toEqual(referencesPageDe.projects.items.map(p => p.id));
    expect(referencesPageDe.projects.items.map(p => p.id)).toEqual(Object.keys(REFERENCE_DEVICES));
    for (const t of [referencesPageDe, referencesPageEn]) {
      for (const p of t.projects.items) expect(p.facts.length).toBe(4);
    }
  });
});

describe('references page look', () => {
  const css = () => compiledCss(SCSS);

  it('shows one device per project below 640px: the phone where there is one, never the tablet', () => {
    const narrow = splitMedia(css(), 'max-width: 639.98px');
    expect(narrow.inside).toContain('.rf-devices--phone .rf-device--laptop,.rf-device--tablet{display:none}');
    expect(narrow.outside).not.toContain('display:none');
  });

  it('keeps the whole line-up from 640px: nothing hides a device on a wider screen', () => {
    expect(splitMedia(css(), 'max-width: 639.98px').outside).not.toMatch(/display:none/);
    expect(css()).not.toContain('max-width:640px');
  });

  it('hyphenates only long compounds: a short word wraps whole instead of being cut in a wide column', () => {
    expect(css()).toMatch(/\.rf-fact__text\{[^}]*hyphens:auto[^}]*hyphenate-limit-chars:16 6 6/);
    // Safari does not know hyphenate-limit-chars: it reads the older longhands (6 + 6 letters at least).
    expect(css()).toMatch(/\.rf-fact__text\{[^}]*-webkit-hyphenate-limit-before:6[^}]*-webkit-hyphenate-limit-after:6/);
  });

  it('ships no rule for the review invitation: with no address set, not even a selector is left of it', () => {
    expect(css()).not.toMatch(/review|bewert/i);
  });

  it('stays under the 6 kB style budget of a component', () => {
    expect(css().length).toBeLessThan(6 * 1024);
  });
});

describe('references page routes', () => {
  const tree = (lang: Lang): Route[] =>
    lang === 'de' ? routes.filter(r => r.path !== 'en') : routes.find(r => r.path === 'en')?.children ?? [];

  it.each([
    ['de', 'referenzen'],
    ['en', 'projects'],
  ] as const)('serves %s at /%s, guarded and lazy, with the page key', async (lang, slug) => {
    const route = tree(lang).find(r => r.path === slug);
    expect(route?.data).toEqual({ lang, pageKey: REFERENCES_PAGE_KEY });
    expect(route?.canActivate?.length).toBe(1);
    expect(await (route?.loadComponent as () => Promise<unknown>)()).toBe(ReferencesPage);
    expect(REFERENCES_PAGE_KEY).toBe('referenzen');
  });

  it('comes before the catch-all of each language', () => {
    for (const lang of ['de', 'en'] as const) {
      const paths = tree(lang).map(r => r.path);
      expect(paths.indexOf(lang === 'de' ? 'referenzen' : 'projects')).toBeLessThan(paths.indexOf('**'));
    }
  });
});
