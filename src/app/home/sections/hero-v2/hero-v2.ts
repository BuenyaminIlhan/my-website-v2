import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LangService } from '../../../services/lang.service';
import { offerTextFor } from '../../../config/offer-text';
import { newHomePath } from '../../../i18n/new-home';
import { SignalLines } from '../../../motion/signal-lines/signal-lines';
import { SiteCheck } from '../../../site-check/site-check';

/**
 * Head of the new home page (positioningV2): the one-sentence positioning, three everyday
 * situations that lead to a product, and the button to the digital check. The console of
 * the old head stays on the right. The look is the one of the old head (hero.scss).
 */
@Component({
  selector: 'app-home-hero-v2',
  imports: [RouterLink, SignalLines, SiteCheck],
  templateUrl: './hero-v2.html',
  styleUrls: ['../hero/hero.scss', './hero-v2.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeHeroV2 {
  protected readonly lang = inject(LangService);
  private readonly offer = computed(() => offerTextFor(this.lang.current()));
  readonly head = computed(() => this.offer().head);
  readonly ui = computed(() => this.offer().ui);
  readonly sentence = computed(() => this.offer().positioning.oneSentence);
  protected readonly staged = signal(false);

  /** The home page in the current language; the contact form sits there under #contact. */
  readonly home = computed(() => newHomePath(this.lang.current()));
}
