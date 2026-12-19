import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LangService } from '../../../services/lang.service';
import { Reveal } from '../../../motion/reveal/reveal';
import { formatPriceLine, offerSiteOf, priceLinesFor, productsOf } from '../../../config/offer';
import { offerTextFor } from '../../../config/offer-text';

/**
 * The product tiles of the new home page: the four products after the digital check, each with
 * its problem, its result, how long it takes and the entry price. The prices come from
 * config/offer.ts; softlyx.tr has none, so its tiles show no price.
 */
@Component({
  selector: 'app-home-product-tiles',
  imports: [RouterLink, Reveal],
  templateUrl: './product-tiles.html',
  styleUrl: './product-tiles.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeProductTiles {
  protected readonly lang = inject(LangService);
  private readonly offer = computed(() => offerTextFor(this.lang.current()));
  readonly ui = computed(() => this.offer().ui);

  readonly tiles = computed(() => {
    const site = offerSiteOf(this.lang.current());
    const { products, ui } = this.offer();
    return productsOf(site)
      .filter(product => product.id !== 'digital-check')
      .map(product => ({
        id: product.path,
        text: products[product.id],
        prices: priceLinesFor(product, site).map(line => formatPriceLine(line, ui)),
      }));
  });
}
