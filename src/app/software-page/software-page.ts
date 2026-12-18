import { ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LangService } from '../services/lang.service';
import { SeoService } from '../services/seo.service';
import { presetState } from '../contact-wizard/form-preset';
import { SITE_CONFIG } from '../config/site.config';
import { Lang, ProjectTypeKey } from '../i18n/translations';
import {
  ENQUIRY_ASSISTANT_KEY, PageKey, SOFTWARE_PAGE_KEY, absoluteUrl, pagePathFor, urlPathsFor,
} from '../i18n/route-map';
import { newHomePath } from '../i18n/new-home';
import { buildServiceGraph } from '../i18n/jsonld';
import { whatsappLink } from '../site-check/check-handoff/check-handoff';
import { Reveal } from '../motion/reveal/reveal';
import type { SolutionQuestion, SolutionSectionHead, SolutionStep } from '../solution-page/solution-page';
import { referencesStripDe } from '../i18n/sections/references-strip.de';
import { referencesStripEn } from '../i18n/sections/references-strip.en';
import { softwarePageDe } from '../i18n/sections/software-page.de';
import { softwarePageEn } from '../i18n/sections/software-page.en';
import { referencesStripTr } from '../i18n/sections/references-strip.tr';
import { softwarePageTr } from '../i18n/sections/software-page.tr';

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

const TEXTS: Record<Lang, SoftwarePageText> = { de: softwarePageDe, en: softwarePageEn, tr: softwarePageTr };
const REFERENCES = { de: referencesStripDe, en: referencesStripEn, tr: referencesStripTr };

/**
 * A card with where its link leads: the enquiry form, or the in-app path of its page
 * (null only where that page is missing in the locale; the spec rules that out).
 */
export type LinkedCard = SoftwareCard & { toForm: boolean; path: string | null };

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
  protected readonly lang = inject(LangService);
  private readonly seo = inject(SeoService);

  readonly text = computed(() => TEXTS[this.lang.current()]);
  readonly references = computed(() => REFERENCES[this.lang.current()]);

  readonly cards = computed<LinkedCard[]>(() => {
    const lang = this.lang.current();
    return this.text().cards.items.map(card => {
      const target = SOFTWARE_CARD_TARGETS[card.id];
      return { ...card, toForm: target === null, path: target === null ? null : pagePathFor(target, lang) };
    });
  });

  /** The page of the enquiry assistant, which the assistants part links to. */
  readonly assistantPath = computed(() => pagePathFor(ENQUIRY_ASSISTANT_KEY, this.lang.current()));

  /** The home page in the current language; the enquiry form sits there under #contact. */
  readonly home = computed(() => newHomePath(this.lang.current()));

  /** Navigation state of the app card's link: the enquiry form starts with apps chosen. */
  readonly appPreset = presetState(APP_PROJECT_TYPE);

  /** WhatsApp link with the prefilled message; null while no number is configured. */
  readonly whatsappHref = computed(() =>
    SITE_CONFIG.whatsappNumber ? whatsappLink(SITE_CONFIG.whatsappNumber, this.text().actions.whatsappMessage) : null,
  );

  constructor() {
    effect(() => this.writeHead(this.text(), this.cards(), this.lang.current()));
    inject(DestroyRef).onDestroy(() => this.seo.clearJsonLd());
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
