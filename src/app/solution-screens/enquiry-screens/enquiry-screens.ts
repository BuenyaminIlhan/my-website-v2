import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { LangService } from '../../services/lang.service';
import type { Lang } from '../../i18n/translations';
import { screensEnquiryDe } from '../../i18n/sections/screens-enquiry.de';
import { screensEnquiryEn, type ScreensEnquiryText } from '../../i18n/sections/screens-enquiry.en';
import { ScreensBlock } from '../screens-block/screens-block';
import { WindowFrame } from '../window-frame/window-frame';
import { EnquiryPhone } from './enquiry-phone/enquiry-phone';
import { EnquiryList } from './enquiry-list/enquiry-list';
import { EnquiryCase } from './enquiry-case/enquiry-case';

/**
 * The texts of the block, by language. Only this block's components import them, so
 * they travel in the block's lazily loaded part, not in the first load of the page.
 */
export const SCREENS_ENQUIRY: Readonly<Record<Lang, ScreensEnquiryText>> = { de: screensEnquiryDe, en: screensEnquiryEn };

/**
 * Block "So sieht das bei Ihnen aus" of the enquiry assistant page: in the evening a
 * customer writes in the chat on the website of an invented business (the phone); the
 * next morning the office sees the enquiries of the night, one of them open with a
 * prepared reply (the window). The solution page loads it lazily; the prerendered page
 * carries it finished. Static: the only motion is the shared reveal.
 */
@Component({
  selector: 'app-enquiry-screens',
  imports: [ScreensBlock, WindowFrame, EnquiryPhone, EnquiryList, EnquiryCase],
  templateUrl: './enquiry-screens.html',
  styleUrl: './enquiry-screens.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EnquiryScreens {
  private readonly lang = inject(LangService);

  readonly text = computed(() => SCREENS_ENQUIRY[this.lang.current()]);
}
