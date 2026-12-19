import { ChangeDetectionStrategy, Component, InjectionToken, OnDestroy, computed, effect, inject } from '@angular/core';
import { LangService } from '../services/lang.service';
import { SITE_CONFIG } from '../config/site.config';
import { SeoService } from '../services/seo.service';
import { urlPathsFor } from '../i18n/route-map';
import { buildSiteGraph } from '../i18n/jsonld';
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
import { HomeHeroV2 } from './sections/hero-v2/hero-v2';
import { HomeProductTiles } from './sections/product-tiles/product-tiles';
import { HomeLayers } from './sections/layers/layers';
import { HomeCaseTeaser } from './sections/case-teaser/case-teaser';
import { HomeScene } from './sections/scene/scene';
import { HomeReviews } from './sections/reviews/reviews';

/**
 * Whether the home page shows the scene "paper chaos to one place" in place of the desk switch.
 * Read from SITE_CONFIG.features.scene; a token for the same reason as HOME_V2. Not on the English page.
 */
export const HOME_SCENE = new InjectionToken<boolean>('HOME_SCENE', {
  providedIn: 'root',
  factory: () => SITE_CONFIG.features.scene,
});

/**
 * Whether the home page shows the new order of the concept of 2026-12-19. Read from
 * SITE_CONFIG.features.positioningV2; a token so a spec can switch it on without touching
 * the release switch itself. English keeps the old page: the new texts exist in German and Turkish.
 */
export const HOME_V2 = new InjectionToken<boolean>('HOME_V2', {
  providedIn: 'root',
  factory: () => SITE_CONFIG.features.positioningV2,
});

/**
 * The home page at / and /en/: one component per section under ./sections, the one
 * and only h1 in the hero. It also carries the site-wide structured data.
 */
@Component({
  selector: 'app-home',
  imports: [HomeHero, HomeScene, HomeReviews, HomeHeroV2, HomeProductTiles, HomeLayers, HomeCaseTeaser, HomeReferencesStrip, HomeDeskSwitch, HomeSolutions, HomeSavingsCalc, HomeFirstSteps, HomeSafety, HomeSoftware, HomeAbout, HomeQuestions, HomeContact],
  templateUrl: './home.html',
  styleUrl: './home.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home implements OnDestroy {
  private lang = inject(LangService);
  private seo = inject(SeoService);
  private readonly v2Switch = inject(HOME_V2);
  /** The new order: switch on and not the English page. */
  readonly v2 = computed(() => this.v2Switch && this.lang.current() !== 'en');
  private readonly sceneSwitch = inject(HOME_SCENE);
  /** The scene instead of the desk switch: switch on and not the English page. */
  readonly scene = computed(() => this.sceneSwitch && this.lang.current() !== 'en');

  constructor() {
    effect(() => {
      const t = this.lang.t();
      const lang = this.lang.current();
      this.seo.update({
        title: t.meta.homeTitle,
        description: t.meta.homeDesc,
        lang,
        // All three languages, on both sites: hreflang names softlyx.tr for Turkish.
        paths: urlPathsFor('home'),
      });
      this.seo.setJsonLd(buildSiteGraph(lang));
    });
  }

  ngOnDestroy() {
    this.seo.clearJsonLd();
  }
}
