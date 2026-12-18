import { ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LangService } from '../services/lang.service';
import { SeoService } from '../services/seo.service';
import { SITE_CONFIG } from '../config/site.config';
import { Lang } from '../i18n/translations';
import { REFERENCES_PAGE_KEY, urlPathsFor } from '../i18n/route-map';
import { newHomePath } from '../i18n/new-home';
import { buildReferencesGraph } from '../i18n/jsonld';
import { whatsappLink } from '../site-check/check-handoff/check-handoff';
import { Reveal } from '../motion/reveal/reveal';
import type { SolutionSectionHead } from '../solution-page/solution-page';
import { referencesPageDe } from '../i18n/sections/references-page.de';
import { referencesPageEn } from '../i18n/sections/references-page.en';
import { referencesPageTr } from '../i18n/sections/references-page.tr';

/** The projects of the page. A third one is a new id here, an entry in REFERENCE_DEVICES and in both texts. */
export type ReferenceId = 'zephir' | 'hausvio';

export type DeviceKind = 'laptop' | 'tablet' | 'phone';

/** One captured screen. The size is the intrinsic size of the file, so the browser reserves the box. */
export interface DeviceImage {
  kind: DeviceKind;
  src: string;
  width: number;
  height: number;
}

export interface ReferenceFact {
  label: string;
  text: string;
}

export interface ReferenceProjectText {
  id: ReferenceId;
  name: string;
  /** One line about what it is; the same words as the strip on the home page. */
  kind: string;
  facts: readonly ReferenceFact[];
  /** What the visitor should know about the pictures, e.g. that the data in them is made up. */
  note: string;
  /** What each picture shows, per device. */
  alt: Readonly<Record<DeviceKind, string>>;
}

export interface ReferencesPageText {
  /** Name of the page: last breadcrumb and name of the list for search engines. */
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
  projects: SolutionSectionHead & { items: readonly ReferenceProjectText[] };
  /** The invitation to a Google review. Shown only while SITE_CONFIG.googleReviewUrl is set. */
  reviews: { eyebrow: string; heading: string; lead: string; empty: string; cta: string };
  contact: SolutionSectionHead;
}

/**
 * The screens of each project: the dark captures where the app has a dark mode (the site
 * itself is dark only), otherwise the one look it has. Zephir has no dark mode. The
 * captures of Zephir show invented names and figures, see the note in its text.
 */
export const REFERENCE_DEVICES: Readonly<Record<ReferenceId, readonly DeviceImage[]>> = {
  zephir: [
    { kind: 'laptop', src: 'assets/img/Zephir.webp', width: 1424, height: 801 },
    { kind: 'tablet', src: 'assets/img/zephir-tablet.webp', width: 598, height: 846 },
    { kind: 'phone', src: 'assets/img/zephir-phone.webp', width: 280, height: 590 },
  ],
  hausvio: [
    { kind: 'laptop', src: 'assets/img/HausVio-dark.webp', width: 1424, height: 801 },
    { kind: 'tablet', src: 'assets/img/hausvio-tablet-dark.webp', width: 598, height: 846 },
    { kind: 'phone', src: 'assets/img/hausvio-phone-dark.webp', width: 280, height: 590 },
  ],
};

/** A device with the text that describes its picture. */
export type ShownDevice = DeviceImage & { alt: string };

/** A project as the template shows it. */
/** `hasPhone`: the phone capture is the one device shown below 640px, see the stylesheet. */
export type ShownProject = ReferenceProjectText & { devices: readonly ShownDevice[]; hasPhone: boolean };

const TEXTS: Record<Lang, ReferencesPageText> = { de: referencesPageDe, en: referencesPageEn, tr: referencesPageTr };

/**
 * The references: what each project is, for whom, what it solves and what Softlyx built,
 * with the screens on laptop, tablet and phone. Below 640px one device per project is
 * shown. The invitation to a Google review sits between the projects and the contact part,
 * and only while a review address is configured. Static content; the only motion is the
 * shared scroll reveal.
 */
@Component({
  selector: 'app-references-page',
  imports: [NgTemplateOutlet, RouterLink, Reveal],
  templateUrl: './references-page.html',
  styleUrl: './references-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReferencesPage {
  protected readonly lang = inject(LangService);
  private readonly seo = inject(SeoService);

  readonly text = computed(() => TEXTS[this.lang.current()]);

  readonly projects = computed<ShownProject[]>(() =>
    this.text().projects.items.map(project => {
      const devices = REFERENCE_DEVICES[project.id].map(device => ({ ...device, alt: project.alt[device.kind] }));
      return { ...project, devices, hasPhone: devices.some(device => device.kind === 'phone') };
    }),
  );

  /** The address for Google reviews. A signal so specs can render both states. */
  readonly reviewUrl = signal<string>(SITE_CONFIG.googleReviewUrl);

  /** Number of the contact part: it follows the projects, and the reviews when they are shown. */
  readonly contactNumber = computed(() => (this.reviewUrl() ? '03' : this.text().contact.eyebrowNumber));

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

  private writeHead(text: ReferencesPageText, lang: Lang): void {
    this.seo.update({
      title: text.metaTitle,
      description: text.metaDescription,
      lang,
      paths: urlPathsFor(REFERENCES_PAGE_KEY),
    });
    const projects = text.projects.items.map(item => ({ name: item.name, description: item.kind }));
    this.seo.setJsonLd(buildReferencesGraph(lang, REFERENCES_PAGE_KEY, { name: text.name, projects }));
  }
}
