import { ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LangService } from '../services/lang.service';
import { SeoService } from '../services/seo.service';
import { InquiryService } from '../services/inquiry.service';
import { SITE_CONFIG } from '../config/site.config';
import { Lang, ProjectTypeKey } from '../i18n/translations';
import { PageKey, urlPathsFor } from '../i18n/route-map';
import { newHomePath } from '../i18n/new-home';
import { buildServiceGraph } from '../i18n/jsonld';
import { sectionText } from '../i18n/sections/section-text';
import { whatsappLink } from '../site-check/check-handoff/check-handoff';
import { Reveal } from '../motion/reveal/reveal';
// Types only: the solution page itself stays out of this page's chunk.
import type {
  SolutionPageText,
  SolutionPoint,
  SolutionQuestion,
  SolutionSectionHead,
  SolutionStep,
} from '../solution-page/solution-page';
import { digitalCheckDe } from '../i18n/sections/digital-check.de';
import { digitalCheckEn } from '../i18n/sections/digital-check.en';

/**
 * The texts of the digital check page, in reading order: head, who it is for, how the
 * day goes, what is in writing at the end, what happens afterwards, questions, contact.
 * Parts that look like those of a solution page share their shapes.
 */
export interface DigitalCheckText {
  /** Last breadcrumb and name of the service for search engines. */
  name: string;
  metaTitle: string;
  metaDescription: string;
  head: { eyebrow: string; title: string; lead: string };
  actions: SolutionPageText['actions'];
  /** Signs that a business is the right one. */
  audience: SolutionSectionHead & { items: readonly SolutionPoint[] };
  day: SolutionSectionHead & { items: readonly SolutionStep[] };
  result: SolutionSectionHead & {
    items: readonly SolutionPoint[];
    /** Whom the result belongs to, said after the list. */
    note: string;
  };
  /** The whole way from the first call to upkeep; the digital check is one step of it. */
  path: SolutionSectionHead & { items: readonly SolutionStep[] };
  questions: SolutionSectionHead & { items: readonly SolutionQuestion[] };
  contact: SolutionSectionHead;
}

export const DIGITAL_CHECK_KEY: PageKey = 'digital-check';

/** The kind of project the enquiry form starts with when a visitor comes from here. */
export const DIGITAL_CHECK_PROJECT_TYPE: ProjectTypeKey = 'digitalCheck';

/** Index of the digital check itself in the path: that step is marked as the current one. */
export const DIGITAL_CHECK_PATH_STEP = 1;

/**
 * The page about the digital check, the paid day in a business that comes before any
 * project. Static content; the only motion is the shared scroll reveal. Both actions
 * lead to the enquiry form on the home page (with the digital check preselected) or to
 * WhatsApp; this page has no form of its own and names no price.
 */
@Component({
  selector: 'app-digital-check-page',
  imports: [NgTemplateOutlet, RouterLink, Reveal],
  templateUrl: './digital-check-page.html',
  styleUrl: './digital-check-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DigitalCheckPage {
  private readonly lang = inject(LangService);
  private readonly seo = inject(SeoService);
  private readonly inquiry = inject(InquiryService);

  readonly text = sectionText({ de: digitalCheckDe, en: digitalCheckEn });
  readonly currentStep = DIGITAL_CHECK_PATH_STEP;

  /** The home page in the current language; the enquiry form sits there under #contact. */
  readonly home = computed(() => newHomePath(this.lang.current()));

  /** WhatsApp link with the prefilled message; null while no number is configured. */
  readonly whatsappHref = computed(() =>
    SITE_CONFIG.whatsappNumber ? whatsappLink(SITE_CONFIG.whatsappNumber, this.text().actions.whatsappMessage) : null,
  );

  constructor() {
    effect(() => this.writeHead(this.text(), this.lang.current()));
    inject(DestroyRef).onDestroy(() => this.seo.clearJsonLd());
  }

  /** Preselects the digital check in the enquiry form the main action leads to. */
  prefillContact(): void {
    this.inquiry.projectType.set(DIGITAL_CHECK_PROJECT_TYPE);
  }

  private writeHead(text: DigitalCheckText, lang: Lang): void {
    this.seo.update({
      title: text.metaTitle,
      description: text.metaDescription,
      lang,
      paths: urlPathsFor(DIGITAL_CHECK_KEY),
    });
    this.seo.setJsonLd(buildServiceGraph(lang, DIGITAL_CHECK_KEY, { name: text.name, description: text.metaDescription }));
  }
}
