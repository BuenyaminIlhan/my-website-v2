import { Signal, computed, inject } from '@angular/core';
import { LangService } from '../../services/lang.service';
import { Lang } from '../translations';

/**
 * The texts of one section for the current language. Call it in a field initializer:
 *   readonly text = sectionText({ de: heroDe, en: heroEn });
 */
export function sectionText<T>(texts: Record<Lang, T>): Signal<T> {
  const lang = inject(LangService);
  return computed(() => texts[lang.current()]);
}
