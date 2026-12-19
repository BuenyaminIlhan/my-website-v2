import { ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LangService } from '../services/lang.service';
import { SeoService } from '../services/seo.service';
import { presetState } from '../contact-wizard/form-preset';
import { SITE_CONFIG } from '../config/site.config';
import { OFFER_PRODUCT_IDS, OfferProductId, formatPriceLine, offerProduct, offerSiteOf, priceLinesFor } from '../config/offer';
import { offerTextFor } from '../config/offer-text';
import { Lang, ProjectTypeKey } from '../i18n/translations';
import { PageKey, urlPathsFor } from '../i18n/route-map';
import { newHomePath } from '../i18n/new-home';
import { buildServiceGraph } from '../i18n/jsonld';
import { whatsappLink } from '../site-check/check-handoff/check-handoff';
import { Reveal } from '../motion/reveal/reveal';

/** The kind of project the enquiry form starts with, per product. */
const PROJECT_TYPE: Record<OfferProductId, ProjectTypeKey> = {
  'digital-check': 'digitalCheck',
  'anfrage-assistent': 'assistant',
  'auftrag-ohne-zettel': 'webApp',
  'angebot-aus-sprachnotiz': 'assistant',
  'betrieb-und-sichtbarkeit': 'maintenance',
};

/** A product page with this key is a wiring bug: fail the prerender, never render an empty page. */
function productIdOf(key: PageKey): OfferProductId {
  const id = OFFER_PRODUCT_IDS.find(candidate => candidate === key);
  if (id === undefined) throw new Error(`ProductPage: "${key}" is not a product of the offer`);
  return id;
}

/**
 * One of the five product pages (concept of 2026-12-19). One template; the words come
 * from the offer texts, the prices from config/offer.ts. Shown only while
 * SITE_CONFIG.features.positioningV2 is on (the routes are not registered otherwise).
 * Softlyx.tr shows no price: its price lines are empty.
 */
@Component({
  selector: 'app-product-page',
  imports: [NgTemplateOutlet, RouterLink, Reveal],
  templateUrl: './product-page.html',
  styleUrl: '../solution-page/solution-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductPage {
  protected readonly lang = inject(LangService);
  private readonly seo = inject(SeoService);

  readonly key = inject(ActivatedRoute).snapshot.data['pageKey'] as PageKey;
  private readonly id = productIdOf(this.key);

  readonly offer = computed(() => offerTextFor(this.lang.current()));
  readonly text = computed(() => this.offer().products[this.id]);
  readonly ui = computed(() => this.offer().ui);

  /** The price lines as words; empty where the site shows no price. */
  readonly prices = computed(() => {
    const ui = this.ui();
    const roles = { main: '', running: ui.roleRunning, website: ui.roleWebsite };
    return priceLinesFor(offerProduct(this.id), offerSiteOf(this.lang.current())).map(priceLine => ({
      role: roles[priceLine.role],
      text: formatPriceLine(priceLine, ui),
    }));
  });

  readonly home = computed(() => newHomePath(this.lang.current()));
  readonly contactPreset = presetState(PROJECT_TYPE[this.id]);

  /** WhatsApp link with a short prefilled message; null while no number is configured. */
  readonly whatsappHref = computed(() =>
    SITE_CONFIG.whatsappNumber ? whatsappLink(SITE_CONFIG.whatsappNumber, this.text().name) : null,
  );

  constructor() {
    effect(() => this.writeHead(this.lang.current()));
    inject(DestroyRef).onDestroy(() => this.seo.clearJsonLd());
  }

  private writeHead(lang: Lang): void {
    const text = this.text();
    this.seo.update({ title: text.metaTitle, description: text.metaDescription, lang, paths: urlPathsFor(this.key) });
    this.seo.setJsonLd(buildServiceGraph(lang, this.key, { name: text.name, description: text.metaDescription }));
  }
}
