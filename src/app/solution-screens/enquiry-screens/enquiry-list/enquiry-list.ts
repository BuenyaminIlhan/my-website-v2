import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { ScreensEnquiryWindow } from '../../../i18n/sections/screens-enquiry.en';

/**
 * The left side of the office window: the enquiries that came in overnight, each with
 * name, time, subject and chips for channel, facts and state. The open one is
 * highlighted; pin 2 sits on the head of the list.
 *
 * Part of a picture: plain blocks, no list or heading roles; the block gives the
 * picture its text alternative.
 */
@Component({
  selector: 'app-enquiry-list',
  templateUrl: './enquiry-list.html',
  styleUrl: './enquiry-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EnquiryList {
  readonly inbox = input.required<ScreensEnquiryWindow>();
}
