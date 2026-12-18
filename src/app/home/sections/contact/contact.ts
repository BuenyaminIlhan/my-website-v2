import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LangService } from '../../../services/lang.service';
import { SITE_CONFIG } from '../../../config/site.config';
import { newHomePath } from '../../../i18n/new-home';
import { sectionText } from '../../../i18n/sections/section-text';
import { contactDe } from '../../../i18n/sections/contact.de';
import { contactEn } from '../../../i18n/sections/contact.en';
import { contactTr } from '../../../i18n/sections/contact.tr';
import { Reveal } from '../../../motion/reveal/reveal';
import { whatsappLink } from '../../../site-check/check-handoff/check-handoff';
import { ContactWizard } from '../../../contact-wizard/contact-wizard';

export interface DialTick {
  /** Rotation around the centre of the dial, in degrees. */
  readonly angle: number;
  /** Every tenth tick is longer. */
  readonly major: boolean;
  /** The first half of the dial is lit. */
  readonly on: boolean;
  /** Where the line starts, measured from the top of the 400 unit square. */
  readonly y1: number;
}

const TICK_COUNT = 120;
const MAJOR_EVERY = 10;
/** The same for every tick: the dial is drawn once at 12 o'clock and rotated. */
const OUTER_RADIUS = 174;

/** 120 ticks, 3 degrees apart. Data instead of script, so they are in the prerendered page. */
export const DIAL_TICKS: readonly DialTick[] = Array.from({ length: TICK_COUNT }, (_, i) => {
  const major = i % MAJOR_EVERY === 0;
  return { angle: i * (360 / TICK_COUNT), major, on: i < TICK_COUNT / 2, y1: 200 - (major ? 160 : 166) };
});

/**
 * Last section of the new home page: a short invitation with two ways in (the form
 * below, WhatsApp), a decorative dial and the enquiry form in a panel. The panel
 * carries the id "contact", the old jump target other pages still link to.
 */
@Component({
  selector: 'app-home-contact',
  imports: [RouterLink, Reveal, ContactWizard],
  templateUrl: './contact.html',
  styleUrl: './contact.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeContact {
  private lang = inject(LangService);
  readonly text = sectionText({ de: contactDe, en: contactEn, tr: contactTr });
  readonly ticks = DIAL_TICKS;
  readonly dialTop = 200 - OUTER_RADIUS;

  /** WhatsApp link with the prefilled message; null while no number is configured. */
  readonly whatsappHref = computed(() =>
    SITE_CONFIG.whatsappNumber ? whatsappLink(SITE_CONFIG.whatsappNumber, this.text().whatsappMessage) : null,
  );

  /**
   * Target of the first button: this page in the current language. The document has a
   * <base href>, so a bare "#fragment" would leave the page.
   */
  page(): string {
    return newHomePath(this.lang.current());
  }
}
