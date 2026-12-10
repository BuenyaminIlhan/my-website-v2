import { ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LangService } from '../services/lang.service';
import { SeoService } from '../services/seo.service';
import { InquiryService } from '../services/inquiry.service';
import { SITE_CONFIG } from '../config/site.config';
import { Lang, ProjectTypeKey } from '../i18n/translations';
import { PageKey, absoluteUrl, urlPathFor, urlPathsFor } from '../i18n/route-map';
import { newHomePath } from '../i18n/new-home';
import { buildServiceGraph } from '../i18n/jsonld';
import { whatsappLink } from '../site-check/check-handoff/check-handoff';
import { Reveal } from '../motion/reveal/reveal';
import type { SolutionQuestion, SolutionSectionHead, SolutionStep } from '../solution-page/solution-page';
import { referencesStripDe } from '../i18n/sections/references-strip.de';
import { referencesStripEn } from '../i18n/sections/references-strip.en';
import { softwarePageDe } from '../i18n/sections/software-page.de';
import { softwarePageEn } from '../i18n/sections/software-page.en';

/** The building blocks of the page, in the order the page shows them. */
export type SoftwareCardId = 'webapp' | 'mobile' | 'website' | 'optimisation' | 'care';

export interface SoftwareCard {
  id: SoftwareCardId;
  title: string;
  body: string;
  /** Text of the link at the bottom of the card. */
  link: string;
}

export interface SoftwarePageText {
  /** Name of the page: last breadcrumb and name of the service for search engines. */
  name: string;
  metaTitle: string;
  metaDescription: string;
  head: { eyebrow: string; title: string; lead: string };
  /** The two actions of the head, repeated in the contact part. */
  actions: {
    /** Leads to the enquiry form on the home page. */
    primary: string;
    /** Opens WhatsApp. */
    secondary: string;
    /** Prefilled WhatsApp message. Plain text; the page encodes it. */
    whatsappMessage: string;
  };
  cards: SolutionSectionHead & { items: readonly SoftwareCard[] };
  steps: SolutionSectionHead & { items: readonly SolutionStep[] };
  /** How the assistants build on this; links to the enquiry assistant. */
  assistants: SolutionSectionHead & { paragraphs: readonly string[]; link: string };
  questions: SolutionSectionHead & { items: readonly SolutionQuestion[] };
  contact: SolutionSectionHead;
}

export const SOFTWARE_PAGE_KEY: PageKey = 'software-und-apps';

/**
 * Where each card leads. A page key is one of the service pages; null is the enquiry
 * form on the home page, for the one building block that has no page of its own.
 */
export const SOFTWARE_CARD_TARGETS: Readonly<Record<SoftwareCardId, PageKey | null>> = {
  webapp: 'web-app-entwicklung',
  mobile: null,
  website: 'website-erstellen-lassen',
  optimisation: 'website-optimierung',
  care: 'sorglos-paket',
};

/** The kind of project the enquiry form starts with when a visitor comes from the app card. */
export const APP_PROJECT_TYPE: ProjectTypeKey = 'mobileApp';

/** The solution page the assistants part links to. */
export const ASSISTANT_PAGE: PageKey = 'anfrage-assistent';

const TEXTS: Record<Lang, SoftwarePageText> = { de: softwarePageDe, en: softwarePageEn };
const REFERENCES = { de: referencesStripDe, en: referencesStripEn };

/** In-app path of a page that must exist in the locale: a missing slug breaks the prerender. */
function pagePath(key: PageKey, lang: Lang): string {
  const path = urlPathFor(key, lang);
  if (path === undefined) throw new Error(`SoftwarePage: page "${key}" has no URL in locale "${lang}"`);
  return '/' + path;
}

/** A card with the in-app path it links to; null leads to the enquiry form. */
export type LinkedCard = SoftwareCard & { path: string | null };

/**
 * Overview of what Softlyx builds: web apps, apps for iPhone and Android, websites,
 * improving an existing website, care and upkeep. Each card leads to its service page;
 * the app card leads to the enquiry form, because apps have no page of their own. Then
 * how a project runs, how the assistants build on this, questions and contact. Static
 * content; the only motion is the shared scroll reveal.
 */
@Component({
  selector: 'app-software-page',
  imports: [NgTemplateOutlet, RouterLink, Reveal],
  templateUrl: './software-page.html',
  styleUrl: './software-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SoftwarePage {
  private readonly lang = inject(LangService);
  private readonly seo = inject(SeoService);
  private readonly inquiry = inject(InquiryService);

  readonly text = computed(() => TEXTS[this.lang.current()]);
  readonly references = computed(() => REFERENCES[this.lang.current()]);

  readonly cards = computed<LinkedCard[]>(() => {
    const lang = this.lang.current();
    return this.text().cards.items.map(card => {
      const target = SOFTWARE_CARD_TARGETS[card.id];
      return { ...card, path: target === null ? null : pagePath(target, lang) };
    });
  });

  readonly assistantPath = computed(() => pagePath(ASSISTANT_PAGE, this.lang.current()));

  /** The home page in the current language; the enquiry form sits there under #contact. */
  readonly home = computed(() => newHomePath(this.lang.current()));

  /** WhatsApp link with the prefilled message; null while no number is configured. */
  readonly whatsappHref = computed(() =>
    SITE_CONFIG.whatsappNumber ? whatsappLink(SITE_CONFIG.whatsappNumber, this.text().actions.whatsappMessage) : null,
  );

  constructor() {
    effect(() => this.writeHead(this.text(), this.cards(), this.lang.current()));
    inject(DestroyRef).onDestroy(() => this.seo.clearJsonLd());
  }

  /** Preselects apps in the enquiry form the app card leads to. */
  prefillApp(): void {
    this.inquiry.projectType.set(APP_PROJECT_TYPE);
  }

  private writeHead(text: SoftwarePageText, cards: readonly LinkedCard[], lang: Lang): void {
    this.seo.update({
      title: text.metaTitle,
      description: text.metaDescription,
      lang,
      paths: urlPathsFor(SOFTWARE_PAGE_KEY),
    });
    const parts = cards.map(card => ({
      name: card.title,
      description: card.body,
      ...(card.path === null ? {} : { url: absoluteUrl(card.path) }),
    }));
    this.seo.setJsonLd(buildServiceGraph(lang, SOFTWARE_PAGE_KEY, { name: text.name, description: text.metaDescription, parts }));
  }
}
