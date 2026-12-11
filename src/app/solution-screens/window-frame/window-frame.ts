import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * A desktop window, drawn: a title bar with the three dots, the title (and, where the
 * window is wide enough, the context after it) and the time, then the projected
 * content. The window is a size container named `win`, so its content can switch its
 * layout by the window's own width.
 *
 * Part of a picture: no roles of its own, the picture around it carries the text
 * alternative.
 */
@Component({
  selector: 'app-window-frame',
  templateUrl: './window-frame.html',
  styleUrl: './window-frame.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WindowFrame {
  /** Name of the program or the view, e.g. "Anfragen". */
  readonly title = input.required<string>();
  /** Whose it is, after the title: "Haustechnik Muster". Left out in a narrow window. */
  readonly context = input('');
  /** Day and time on the right of the bar. */
  readonly time = input.required<string>();
  /**
   * For a long title (a file name): below 460px of window the dots and the time leave the
   * bar, below 300px the bar's type gets smaller, so the title stays whole on one line.
   */
  readonly tight = input(false);
}
