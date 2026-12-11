import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { ScreensKnowledgePhone } from '../../../i18n/sections/screens-knowledge.en';
import { PhoneFrame } from '../../phone-frame/phone-frame';

/**
 * The phone of the knowledge block: the internal app of the invented business, with its
 * dark head and a chat. An employee asks; the first answer names its document and page,
 * the second finds nothing and says the question went on to the office.
 *
 * Part of a picture: no roles of its own, the block gives it its text alternative.
 */
@Component({
  selector: 'app-knowledge-phone',
  imports: [PhoneFrame],
  templateUrl: './knowledge-phone.html',
  styleUrl: './knowledge-phone.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KnowledgePhone {
  readonly text = input.required<ScreensKnowledgePhone>();
}
