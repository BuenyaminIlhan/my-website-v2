import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { ScreensSlip } from '../../../i18n/sections/screens-office.en';

/**
 * The camera view in the site app: corner marks around a delivery note lying slightly
 * askew, as it was photographed on site. The printed lines, the line added by hand
 * and the signature are real text, large enough to read.
 *
 * Part of a picture: plain blocks, no table or list; the block gives the picture its
 * text alternative.
 */
@Component({
  selector: 'app-office-slip',
  templateUrl: './office-slip.html',
  styleUrl: './office-slip.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OfficeSlip {
  readonly slip = input.required<ScreensSlip>();
}
