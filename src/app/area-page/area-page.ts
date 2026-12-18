import { ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LangService } from '../services/lang.service';
import { SeoService } from '../services/seo.service';
import { SITE_CONFIG } from '../config/site.config';
import { AreaPageKey, AreaPageKeyTr, DIGITAL_CHECK_KEY, PageKey, pagePathFor, urlPathsFor } from '../i18n/route-map';
import { buildAreaGraph } from '../i18n/jsonld';
import { Reveal } from '../motion/reveal/reveal';
import type { SolutionQuestion } from '../solution-page/solution-page';
import { areaPagesDe } from '../i18n/sections/area-pages.de';
import { areaPagesTr } from '../i18n/sections/area-pages.tr';
import { AREA_CONTACT, AreaLang, areaLangOf } from './area-contact';

/** A link inside running text: the words shown and the page they lead to. */
export interface AreaLink {
  text: string;
  page: PageKey;
}

/** One paragraph: plain text with links in between, in reading order. */
export type AreaParagraph = readonly (string | AreaLink)[];

export interface AreaSection {
  heading: string;
  paragraphs: readonly AreaParagraph[];
}

/** The texts of one page for a place Softlyx works in. Each page exists in one language. */
export interface AreaPageText {
  /** The place: footer link, last breadcrumb and area of the page for search engines. */
  city: string;
  metaTitle: string;
  metaDescription: string;
  head: { eyebrow: string; title: string; lead: string };
  sections: readonly AreaSection[];
  questions: { heading: string; items: readonly SolutionQuestion[] };
}

/** A paragraph part as the template renders it: text, or a link with its resolved path. */
export type ShownPart = { kind: 'text'; text: string } | { kind: 'link'; text: string; path: string };

/** "491732856136" as people read it: "+49 173 2856136". German mobile numbers only. */
export function displayPhone(digits: string): string {
  return `+${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5)}`;
}

/** The texts of every city page of both sites, by page key. */
const AREA_TEXTS: Readonly<Record<AreaPageKey | AreaPageKeyTr, AreaPageText>> = { ...areaPagesDe, ...areaPagesTr };

/**
 * A page for one place Softlyx works in (SEO brief of 2026-12-18): the everyday problem,
 * what Softlyx builds, how the start goes, the link to the place, three questions and
 * the way to get in touch. German pages on softlyx.de, Turkish ones on softlyx.tr; the
 * route says which place and which language.
 */
@Component({
  selector: 'app-area-page',
  imports: [NgTemplateOutlet, RouterLink, Reveal],
  templateUrl: './area-page.html',
  styleUrl: './area-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AreaPage {
  private readonly lang = inject(LangService);
  private readonly seo = inject(SeoService);

  readonly key = inject(ActivatedRoute).snapshot.data['pageKey'] as AreaPageKey | AreaPageKeyTr;
  /** The language of the page; the langGuard has set it before the page is built. */
  private readonly pageLang: AreaLang = areaLangOf(this.lang.current());
  readonly text = computed(() => AREA_TEXTS[this.key]);
  readonly contact = AREA_CONTACT[this.pageLang];

  /** Every paragraph with its links resolved; a link to a page that does not exist stays text. */
  readonly sections = computed(() =>
    this.text().sections.map(section => ({
      heading: section.heading,
      paragraphs: section.paragraphs.map(paragraph => paragraph.map(part => this.shown(part))),
    })),
  );

  readonly digitalCheckPath = pagePathFor(DIGITAL_CHECK_KEY, this.pageLang);
  readonly phoneHref = SITE_CONFIG.phoneNumber ? `tel:+${SITE_CONFIG.phoneNumber}` : null;
  readonly phoneText = SITE_CONFIG.phoneNumber ? displayPhone(SITE_CONFIG.phoneNumber) : '';
  readonly mailHref = `mailto:${SITE_CONFIG.email}`;
  readonly mailText = SITE_CONFIG.email;

  constructor() {
    effect(() => this.writeHead(this.text()));
    inject(DestroyRef).onDestroy(() => this.seo.clearJsonLd());
  }

  private shown(part: string | AreaLink): ShownPart {
    if (typeof part === 'string') return { kind: 'text', text: part };
    const path = pagePathFor(part.page, this.pageLang);
    return path === null ? { kind: 'text', text: part.text } : { kind: 'link', text: part.text, path };
  }

  private writeHead(text: AreaPageText): void {
    this.seo.update({
      title: text.metaTitle,
      description: text.metaDescription,
      lang: this.lang.current(),
      paths: urlPathsFor(this.key),
    });
    this.seo.setJsonLd(buildAreaGraph(this.pageLang, this.key, { name: text.head.title, city: text.city }));
  }
}
