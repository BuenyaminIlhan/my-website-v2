import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { LangService } from '../../services/lang.service';
import type { Lang } from '../../i18n/translations';
import { screensKnowledgeDe } from '../../i18n/sections/screens-knowledge.de';
import { screensKnowledgeEn, type ScreensKnowledgeText } from '../../i18n/sections/screens-knowledge.en';
import { ScreensBlock } from '../screens-block/screens-block';
import { WindowFrame } from '../window-frame/window-frame';
import { KnowledgePhone } from './knowledge-phone/knowledge-phone';
import { KnowledgeContents } from './knowledge-contents/knowledge-contents';
import { KnowledgePage } from './knowledge-page/knowledge-page';

/**
 * The texts of the block, by language. Only this block's components import them, so
 * they travel in the block's lazily loaded part, not in the first load of the page.
 */
export const SCREENS_KNOWLEDGE: Readonly<Record<Lang, ScreensKnowledgeText>> = {
  de: screensKnowledgeDe,
  en: screensKnowledgeEn,
};

/**
 * Block "So sieht das bei Ihnen aus" of the knowledge assistant page: an employee asks
 * in the internal app on the phone, the answer names its document and page, and the
 * window shows that page with the passage highlighted. The solution page loads it
 * lazily; the prerendered page carries it finished. Static: the only motion is the
 * shared reveal.
 */
@Component({
  selector: 'app-knowledge-screens',
  imports: [ScreensBlock, WindowFrame, KnowledgePhone, KnowledgeContents, KnowledgePage],
  templateUrl: './knowledge-screens.html',
  styleUrl: './knowledge-screens.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KnowledgeScreens {
  private readonly lang = inject(LangService);

  readonly text = computed(() => SCREENS_KNOWLEDGE[this.lang.current()]);
}
