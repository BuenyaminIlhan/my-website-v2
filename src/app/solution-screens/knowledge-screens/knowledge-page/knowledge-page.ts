import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { ScreensKnowledgePage } from '../../../i18n/sections/screens-knowledge.en';

/**
 * One page of the document on paper: running head, chapter, text, the highlighted
 * passage the answer quotes (with pin 3 on the line that says so), a small table, the
 * closing sentence and the foot. The chapter number is the open entry of the contents.
 * The table is built from plain blocks: no table role inside the picture.
 */
@Component({
  selector: 'app-knowledge-page',
  templateUrl: './knowledge-page.html',
  styleUrl: './knowledge-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KnowledgePage {
  readonly page = input.required<ScreensKnowledgePage>();
  /** Number of the chapter this page shows. */
  readonly number = input.required<number>();
}
