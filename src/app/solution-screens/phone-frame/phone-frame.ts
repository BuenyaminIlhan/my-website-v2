import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * A phone, drawn: the body, the screen with its status bar (clock, camera island,
 * signal and battery) and whatever is projected as the screen's content.
 *
 * The screen takes its colours from `--screen` and `--screen-ink`, which the
 * component around it may set (a business's own website keeps its own colours); without
 * them it uses the site's surface and text. Part of a picture: no roles of its own, the
 * picture around it carries the text alternative.
 */
@Component({
  selector: 'app-phone-frame',
  templateUrl: './phone-frame.html',
  styleUrl: './phone-frame.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PhoneFrame {
  /** The clock in the status bar, e.g. "21:52". */
  readonly time = input.required<string>();
}
