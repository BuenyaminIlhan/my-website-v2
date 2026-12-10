import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { IntakeDemoText, IntakeRequest } from '../../i18n/sections/intake-demo.en';

/**
 * The incoming enquiry: a conversation in the website chat at night. The first message
 * stands there from step 0; the assistant's question, the answer with its attachment and
 * the closing reply follow at steps 1 to 3.
 *
 * Part of the demo's picture: no roles of its own (see IntakePaper).
 */
@Component({
  selector: 'app-intake-chat',
  templateUrl: './intake-chat.html',
  styleUrl: './intake-chat.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'intake-col', '[class.is-on]': 'step() >= 0' },
})
export class IntakeChat {
  readonly request = input.required<IntakeRequest>();
  readonly text = input.required<IntakeDemoText>();
  readonly step = input.required<number>();

  /** Whether message `index` (0 to 3) has come in. */
  shown(index: number): boolean {
    return this.step() >= index;
  }
}
