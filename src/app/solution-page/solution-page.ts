import { ChangeDetectionStrategy, Component, DestroyRef, InjectionToken, computed, effect, inject } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LangService } from '../services/lang.service';
import { SeoService } from '../services/seo.service';
import { presetState } from '../contact-wizard/form-preset';
import { SITE_CONFIG } from '../config/site.config';
import { Lang, ProjectTypeKey } from '../i18n/translations';
import { ENQUIRY_ASSISTANT_KEY, KNOWLEDGE_ASSISTANT_KEY, OFFICE_ASSISTANT_KEY, PageKey, urlPathsFor } from '../i18n/route-map';
import { newHomePath } from '../i18n/new-home';
import { buildServiceGraph } from '../i18n/jsonld';
import { whatsappLink } from '../site-check/check-handoff/check-handoff';
import { Reveal } from '../motion/reveal/reveal';
import { SOLUTION_SCREENS } from '../solution-screens/solution-screens-switch';
import { EnquiryScreens } from '../solution-screens/enquiry-screens/enquiry-screens';
import { OfficeScreens } from '../solution-screens/office-screens/office-screens';
import { KnowledgeScreens } from '../solution-screens/knowledge-screens/knowledge-screens';
import { solutionEnquiryDe } from '../i18n/sections/solution-enquiry.de';
import { solutionEnquiryEn } from '../i18n/sections/solution-enquiry.en';
import { solutionOfficeDe } from '../i18n/sections/solution-office.de';
import { solutionOfficeEn } from '../i18n/sections/solution-office.en';
import { solutionKnowledgeDe } from '../i18n/sections/solution-knowledge.de';
import { solutionKnowledgeEn } from '../i18n/sections/solution-knowledge.en';

// The contract of a solution page. Every solution writes one object of this shape per
// language (i18n/sections/solution-<name>.de.ts and .en.ts); the page renders it in a
// fixed order: head, problem, tasks, the example screens (behind features.solutionScreens,
// where the page has a block), steps, benefits, demo (behind features.demos), safety,
// questions, contact.

/** Heading block of one part of the page: number, label, h2, optional lead. */
export interface SolutionSectionHead {
  eyebrowNumber: string;
  eyebrow: string;
  heading: string;
  lead?: string;
}

/** A titled piece of text: a task, a benefit, a safety statement. */
export interface SolutionPoint {
  title: string;
  body: string;
}

/** A moment from the owner's day: a clock time and what happens then. */
export interface SolutionMoment {
  time: string;
  text: string;
}

export interface SolutionStep {
  number: string;
  title: string;
  /** Small mono line under the title. */
  sub: string;
  body: string;
  /** Text link under the step to a page that explains it, where one exists. */
  link?: { page: PageKey; label: string };
}

export interface SolutionQuestion {
  question: string;
  answer: string;
}

export interface SolutionPageText {
  /** Name of the solution: last breadcrumb and name of the service for search engines. */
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
  problem: SolutionSectionHead & {
    moments: readonly SolutionMoment[];
    /** What it costs, said after the moments. */
    cost: string;
  };
  tasks: SolutionSectionHead & { items: readonly SolutionPoint[] };
  steps: SolutionSectionHead & { items: readonly SolutionStep[] };
  benefits: SolutionSectionHead & {
    items: readonly SolutionPoint[];
    /**
     * An example calculation. The label must say that it is an example. Only where the
     * offer concept names the figures for it: a page without such figures leaves it out.
     */
    example?: { label: string; text: string };
  };
  /** Only rendered while features.demos is on. Has no number: it may be missing. */
  demo: { eyebrow: string; heading: string; lead: string };
  safety: SolutionSectionHead & { items: readonly SolutionPoint[] };
  questions: SolutionSectionHead & { items: readonly SolutionQuestion[] };
  contact: SolutionSectionHead;
}

/**
 * Whether the place for the live demo is rendered. Read from SITE_CONFIG.features.demos;
 * a token so a spec can switch it on without touching the release switch itself.
 */
export const SOLUTION_DEMOS = new InjectionToken<boolean>('SOLUTION_DEMOS', {
  providedIn: 'root',
  factory: () => SITE_CONFIG.features.demos,
});

/**
 * The texts of every solution page, by page key. A new solution adds its two text
 * files here, its key to SOLUTION_KEYS in app.routes.ts and its slugs to routes.json,
 * with a named constant for the key in route-map.ts.
 */
export const SOLUTION_TEXTS: Partial<Record<PageKey, Record<Lang, SolutionPageText>>> = {
  [ENQUIRY_ASSISTANT_KEY]: { de: solutionEnquiryDe, en: solutionEnquiryEn },
  [OFFICE_ASSISTANT_KEY]: { de: solutionOfficeDe, en: solutionOfficeEn },
  [KNOWLEDGE_ASSISTANT_KEY]: { de: solutionKnowledgeDe, en: solutionKnowledgeEn },
};

/**
 * The pages that have a block "So sieht das bei Ihnen aus" (solution-screens). Each key
 * here needs its @case in solution-page.html; a page without a block renders nothing
 * of it, whatever the switch says.
 */
export const SCREENS_PAGES: readonly PageKey[] = [ENQUIRY_ASSISTANT_KEY, OFFICE_ASSISTANT_KEY, KNOWLEDGE_ASSISTANT_KEY];

/** The kind of project the enquiry form starts with when a visitor comes from here. */
export const SOLUTION_PROJECT_TYPE: ProjectTypeKey = 'assistant';

/**
 * One solution page, rendered from a typed text object: head, the problem from the
 * owner's day, what the assistant does, an example in two screens (only while
 * features.solutionScreens is on, lazily loaded), how it starts, what it brings, the demo (only
 * while features.demos is on), what stays with the owner, questions, contact. Static
 * content; the only motion is the shared scroll reveal. Both actions lead to the
 * enquiry form on the home page or to WhatsApp; this page has no form of its own.
 */
@Component({
  selector: 'app-solution-page',
  imports: [NgTemplateOutlet, RouterLink, Reveal, EnquiryScreens, OfficeScreens, KnowledgeScreens],
  templateUrl: './solution-page.html',
  styleUrl: './solution-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SolutionPage {
  protected readonly lang = inject(LangService);
  private readonly seo = inject(SeoService);

  readonly key = inject(ActivatedRoute).snapshot.data['pageKey'] as PageKey;
  private readonly texts = textsFor(this.key);

  readonly text = computed(() => this.texts[this.lang.current()]);
  readonly demos = inject(SOLUTION_DEMOS);
  /** The example screens: only with the switch on and only where the page has a block. */
  readonly screens = inject(SOLUTION_SCREENS) && SCREENS_PAGES.includes(this.key);
  protected readonly enquiryKey = ENQUIRY_ASSISTANT_KEY;
  protected readonly officeKey = OFFICE_ASSISTANT_KEY;
  protected readonly knowledgeKey = KNOWLEDGE_ASSISTANT_KEY;

  /** The home page in the current language; the enquiry form sits there under #contact. */
  readonly home = computed(() => newHomePath(this.lang.current()));

  /** Navigation state of the main action: the enquiry form starts with the assistant chosen. */
  readonly contactPreset = presetState(SOLUTION_PROJECT_TYPE);

  /** WhatsApp link with the prefilled message; null while no number is configured. */
  readonly whatsappHref = computed(() =>
    SITE_CONFIG.whatsappNumber ? whatsappLink(SITE_CONFIG.whatsappNumber, this.text().actions.whatsappMessage) : null,
  );

  constructor() {
    effect(() => this.writeHead(this.text(), this.lang.current()));
    inject(DestroyRef).onDestroy(() => this.seo.clearJsonLd());
  }

  private writeHead(text: SolutionPageText, lang: Lang): void {
    this.seo.update({
      title: text.metaTitle,
      description: text.metaDescription,
      lang,
      paths: urlPathsFor(this.key),
    });
    this.seo.setJsonLd(buildServiceGraph(lang, this.key, { name: text.name, description: text.metaDescription }));
  }
}

/** A route to a key without texts is a wiring bug: fail the prerender, never render an empty page. */
function textsFor(key: PageKey): Record<Lang, SolutionPageText> {
  const texts = SOLUTION_TEXTS[key];
  if (texts === undefined) throw new Error(`SolutionPage: no texts for page "${key}"`);
  return texts;
}
