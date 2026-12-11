import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { ScreensOfficePhone } from '../../../i18n/sections/screens-office.en';
import { PhoneFrame } from '../../phone-frame/phone-frame';
import { OfficeSlip } from '../office-slip/office-slip';

/**
 * The phone of the office block: the business's site app with the camera on a
 * delivery note and, over it, the sheet that books what it read to the right job. The
 * printed lines are ticked; the line added by hand is not booked but marked to check
 * (pin 3). Pin 2 sits on the phone's corner, set by the block.
 *
 * Part of a picture: no roles of its own and nothing to press; the block gives it its
 * text alternative.
 */
@Component({
  selector: 'app-office-phone',
  imports: [PhoneFrame, OfficeSlip],
  templateUrl: './office-phone.html',
  styleUrl: './office-phone.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OfficePhone {
  readonly text = input.required<ScreensOfficePhone>();
}
