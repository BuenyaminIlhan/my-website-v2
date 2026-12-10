import { ChangeDetectionStrategy, Component, effect, inject } from '@angular/core';
import { LangService } from '../services/lang.service';
import { SeoService } from '../services/seo.service';
import { isNoindex, urlPathsFor } from '../i18n/route-map';
import { SITE_CONFIG } from '../config/site.config';
import { HomeHero } from './sections/hero/hero';
import { HomeReferencesStrip } from './sections/references-strip/references-strip';
import { HomeSolutions } from './sections/solutions/solutions';
import { HomeSavingsCalc } from './sections/savings-calc/savings-calc';
import { HomeFirstSteps } from './sections/first-steps/first-steps';
import { HomeSafety } from './sections/safety/safety';
import { HomeDeskSwitch } from './sections/desk-switch/desk-switch';
import { HomeSoftware } from './sections/software/software';
import { HomeAbout } from './sections/about/about';
import { HomeQuestions } from './sections/questions/questions';
import { HomeContact } from './sections/contact/contact';

/**
 * The new home page while it is being built, served at /vorschau/ and /en/vorschau/.
 * Temporary: a later task swaps it in for the current home page and removes the
 * preview route. Closed to search engines until then. Later tasks fill it section
 * by section; the one and only h1 comes with the hero.
 */
@Component({
  selector: 'app-home-next',
  imports: [HomeHero, HomeReferencesStrip, HomeDeskSwitch, HomeSolutions, HomeSavingsCalc, HomeFirstSteps, HomeSafety, HomeSoftware, HomeAbout, HomeQuestions, HomeContact],
  templateUrl: './home-next.html',
  styleUrl: './home-next.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeNext {
  private lang = inject(LangService);
  private seo = inject(SeoService);

  constructor() {
    effect(() => {
      this.seo.update({
        title: `Preview | ${SITE_CONFIG.brandName}`,
        description: 'Preview of the new home page. Not for search engines.',
        lang: this.lang.current(),
        paths: urlPathsFor('vorschau'),
        noindex: isNoindex('vorschau'),
      });
    });
  }
}
