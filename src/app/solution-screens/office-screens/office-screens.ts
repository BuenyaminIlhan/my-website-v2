import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { LangService } from '../../services/lang.service';
import type { Lang } from '../../i18n/translations';
import { screensOfficeDe } from '../../i18n/sections/screens-office.de';
import { screensOfficeEn, type ScreensOfficeText } from '../../i18n/sections/screens-office.en';
import { ScreensBlock } from '../screens-block/screens-block';
import { WindowFrame } from '../window-frame/window-frame';
import { OfficeMemo } from './office-memo/office-memo';
import { OfficeOffer } from './office-offer/office-offer';
import { OfficePhone } from './office-phone/office-phone';

/**
 * The texts of the block, by language. Only this block's components import them, so
 * they travel in the block's lazily loaded part, not in the first load of the page.
 */
export const SCREENS_OFFICE: Readonly<Record<Lang, ScreensOfficeText>> = { de: screensOfficeDe, en: screensOfficeEn };

/**
 * Block "So sieht das bei Ihnen aus" of the office assistant page, window first: in the
 * office a voice note from the building site has become a quote on the business's own
 * letterhead, waiting for approval (the window, pin 1); on site a delivery note is
 * photographed and booked to the right job (the phone, pin 2), with the one line that
 * cannot be read left open (pin 3). The solution page loads it lazily; the prerendered
 * page carries it finished. Static: the only motion is the shared reveal.
 */
@Component({
  selector: 'app-office-screens',
  imports: [ScreensBlock, WindowFrame, OfficeMemo, OfficeOffer, OfficePhone],
  templateUrl: './office-screens.html',
  styleUrl: './office-screens.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OfficeScreens {
  private readonly langService = inject(LangService);

  readonly lang = computed(() => this.langService.current());
  readonly text = computed(() => SCREENS_OFFICE[this.lang()]);
}
