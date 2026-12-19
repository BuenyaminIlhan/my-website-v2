import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LangService } from '../../../services/lang.service';
import { Reveal } from '../../../motion/reveal/reveal';
import { offerTextFor } from '../../../config/offer-text';

/** The short version of the hausvio case study on the home page, with the link to the long page. */
@Component({
  selector: 'app-home-case-teaser',
  imports: [RouterLink, Reveal],
  templateUrl: './case-teaser.html',
  styleUrl: './case-teaser.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeCaseTeaser {
  protected readonly lang = inject(LangService);
  readonly text = computed(() => offerTextFor(this.lang.current()).caseStudy);
}
