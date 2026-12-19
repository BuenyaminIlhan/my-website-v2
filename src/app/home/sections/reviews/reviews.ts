import { ChangeDetectionStrategy, Component, InjectionToken, computed, inject } from '@angular/core';
import { LangService } from '../../../services/lang.service';
import { Reveal } from '../../../motion/reveal/reveal';
import { SITE_CONFIG } from '../../../config/site.config';
import { REVIEW_DATA, ReviewData } from '../../../config/reviews';
import { offerSiteOf } from '../../../config/offer';
import { reviewsDe } from '../../../i18n/sections/reviews.de';
import { reviewsTr } from '../../../i18n/sections/reviews.tr';

/** The reviews of both sites; a token so a spec can bring its own. */
export const REVIEWS = new InjectionToken<ReviewData>('REVIEWS', { providedIn: 'root', factory: () => REVIEW_DATA });

/**
 * The reviews section of the new home page. It renders nothing at all while the list of its
 * site is empty (not even a heading); with entries: the list, a link "write a review" to the
 * Google profile (only while SITE_CONFIG.googleReviewUrl is set) and the note on how reviews
 * are collected. A plain link, no script, no frame, no image from outside.
 */
@Component({
  selector: 'app-home-reviews',
  imports: [Reveal],
  templateUrl: './reviews.html',
  styleUrl: './reviews.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeReviews {
  private readonly lang = inject(LangService);
  private readonly data = inject(REVIEWS);
  readonly text = computed(() => (this.lang.current() === 'tr' ? reviewsTr : reviewsDe));
  readonly reviews = computed(() => this.data[offerSiteOf(this.lang.current())].reviews);
  readonly writeUrl = SITE_CONFIG.googleReviewUrl;

  stars(n: number): string {
    return this.text().starsLabel.replace('{n}', String(n));
  }
}
