import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { ScreensCase } from '../../../i18n/sections/screens-enquiry.en';

/**
 * The right side of the office window: the open enquiry with every detail and the
 * reply the assistant prepared, with its two buttons drawn, and the note that no price
 * was named. Pin 3 sits on the reply.
 *
 * Part of a picture: plain blocks and spans, no headings and nothing to press; the
 * block gives the picture its text alternative.
 */
@Component({
  selector: 'app-enquiry-case',
  templateUrl: './enquiry-case.html',
  styleUrl: './enquiry-case.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EnquiryCase {
  readonly detail = input.required<ScreensCase>();
}
