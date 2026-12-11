import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { ScreensEnquiryPhone } from '../../../i18n/sections/screens-enquiry.en';
import { PhoneFrame } from '../../phone-frame/phone-frame';

/**
 * The phone of the enquiry block: the website of the invented business in the evening,
 * with its chat. The customer asks, the assistant answers and asks for what the
 * business needs; one message carries the photos.
 *
 * Part of a picture: no roles of its own, the block gives it its text alternative.
 */
@Component({
  selector: 'app-enquiry-phone',
  imports: [PhoneFrame],
  templateUrl: './enquiry-phone.html',
  styleUrl: './enquiry-phone.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EnquiryPhone {
  readonly text = input.required<ScreensEnquiryPhone>();
}
