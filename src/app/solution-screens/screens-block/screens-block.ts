import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { LangService } from '../../services/lang.service';
import { Reveal } from '../../motion/reveal/reveal';
import type { Lang } from '../../i18n/translations';
import { screensDe } from '../../i18n/sections/screens.de';
import { screensEn, type ScreensBlockText, type ScreensText } from '../../i18n/sections/screens.en';

const SHARED: Readonly<Record<Lang, ScreensText>> = { de: screensDe, en: screensEn };

/** Id of the block's h2; the section around the block is labelled by it. */
export const SCREENS_HEADING_ID = 'h-beispiel';

/**
 * One block "So sieht das bei Ihnen aus": the head (label "Beispiel", h2, lead), two
 * pictures side by side from 960px (the phone 320px wide, then the window; `reversed`
 * puts the window first, in the document too) and three numbered captions.
 *
 * Each picture is one image for assistive tech: role="img" with the text alternative
 * from the block's text; what is projected into it carries no roles. The captions are
 * real text in an ordered list and tell the story. The block projects its pictures by
 * attribute: `[phone]` and `[window]`. Static: the only motion is the shared reveal.
 */
@Component({
  selector: 'app-screens-block',
  imports: [NgTemplateOutlet, Reveal],
  templateUrl: './screens-block.html',
  styleUrl: './screens-block.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ScreensBlock {
  private readonly lang = inject(LangService);

  readonly text = input.required<ScreensBlockText>();
  /** Window first, phone second: on screen from 960px and in the document at every width. */
  readonly reversed = input(false);
  /** Number of the pin on the phone's corner: 1, or 2 where the story starts in the window. */
  readonly phonePin = input(1);

  readonly shared = computed(() => SHARED[this.lang.current()]);
  readonly headingId = SCREENS_HEADING_ID;
}
