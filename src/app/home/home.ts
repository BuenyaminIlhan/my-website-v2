import { ChangeDetectionStrategy, Component, OnDestroy, effect, inject, signal } from '@angular/core';
import { LangService } from '../services/lang.service';
import { SeoService } from '../services/seo.service';
import { urlPathsFor } from '../i18n/route-map';
import { buildSiteGraph } from '../i18n/jsonld';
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
 * The home page at / and /en/: one component per section under ./sections, the one
 * and only h1 in the hero. It also carries the site-wide structured data.
 */
@Component({
  selector: 'app-home',
  imports: [HomeHero, HomeReferencesStrip, HomeDeskSwitch, HomeSolutions, HomeSavingsCalc, HomeFirstSteps, HomeSafety, HomeSoftware, HomeAbout, HomeQuestions, HomeContact],
  templateUrl: './home.html',
  styleUrl: './home.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home implements OnDestroy {
  private lang = inject(LangService);
  private seo = inject(SeoService);

  /** Only the home page has a Turkish counterpart we know the URL of; a signal so specs can set it. */
  readonly turkishSiteUrl = signal<string>(SITE_CONFIG.turkishSiteUrl);

  constructor() {
    effect(() => {
      const t = this.lang.t();
      const lang = this.lang.current();
      const trUrl = this.turkishSiteUrl();
      this.seo.update({
        title: t.meta.homeTitle,
        description: t.meta.homeDesc,
        lang,
        paths: urlPathsFor('home'),
        externalAlternates: trUrl ? [{ hreflang: 'tr', href: trUrl }] : [],
      });
      this.seo.setJsonLd(buildSiteGraph(lang, t));
    });
  }

  ngOnDestroy() {
    this.seo.clearJsonLd();
  }
}
