import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * The contents of the document in the side column of the window: the chapters as
 * numbered rows, the open one marked. Pin 2 sits on its head. Plain blocks, no list
 * role: the block gives the picture its text alternative.
 */
@Component({
  selector: 'app-knowledge-contents',
  templateUrl: './knowledge-contents.html',
  styleUrl: './knowledge-contents.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KnowledgeContents {
  readonly heading = input.required<string>();
  readonly entries = input.required<readonly string[]>();
  /** Number (from 1) of the open chapter. */
  readonly current = input.required<number>();
}
