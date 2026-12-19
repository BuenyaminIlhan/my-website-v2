import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { LangService } from '../../../services/lang.service';
import { Reveal } from '../../../motion/reveal/reveal';
import { offerTextFor } from '../../../config/offer-text';

/**
 * "Alles aus einer Hand": four layers as one drawing (inline SVG, no image file) and one
 * sentence for each. Static; the only motion is the shared reveal.
 */
@Component({
  selector: 'app-home-layers',
  imports: [Reveal],
  templateUrl: './layers.html',
  styleUrl: './layers.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeLayers {
  private readonly lang = inject(LangService);
  readonly text = computed(() => offerTextFor(this.lang.current()).layers);
  /** Top edge of each layer's band in the drawing, top to bottom. */
  readonly bands = [0, 62, 124, 186] as const;
}
