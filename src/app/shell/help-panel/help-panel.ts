import { ChangeDetectionStrategy, Component, ElementRef, HostListener, inject, signal, computed, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LangService } from '../../services/lang.service';
import { newHomePath } from '../../i18n/new-home';
import { sectionText } from '../../i18n/sections/section-text';
import { helpPanelButtonDe } from '../../i18n/sections/help-panel-button.de';
import { helpPanelButtonEn } from '../../i18n/sections/help-panel-button.en';
import { HelpPanelContent } from './help-panel-content';
import { HELP_PANEL } from './help-panel.token';

/**
 * The "Questions?" button at the bottom right and its small window (not modal): three
 * common questions with fixed answers, two ways to the office, and the plain statement
 * that no AI answers here yet. A help window, not a chat.
 *
 * If the window's code cannot be fetched (no network), a short framed message with the
 * link to the contact form takes its place.
 *
 * Only the button belongs to the first load. The window is a deferred block that is
 * fetched when it is first opened (or when the pointer reaches the button), so the
 * pages do not carry its styles. Closed it is hidden; the server renders it closed
 * and nothing differs when the page takes over.
 *
 * Escape closes it and hands the focus back to the button; so does the close button.
 * A click outside, and the focus moving on to the page, close it too (as the header
 * menu does). It is rendered only while SITE_CONFIG.features.helpPanel is on.
 */
@Component({
  selector: 'app-help-panel',
  imports: [HelpPanelContent, RouterLink],
  templateUrl: './help-panel.html',
  styleUrl: './help-panel.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HelpPanel {
  private readonly lang = inject(LangService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly button = viewChild<ElementRef<HTMLButtonElement>>('fab');

  readonly enabled = inject(HELP_PANEL);
  readonly text = sectionText({ de: helpPanelButtonDe, en: helpPanelButtonEn });
  readonly open = signal(false);
  /** The contact form of the home page, for the message shown when the window cannot load. */
  readonly homePath = computed(() => newHomePath(this.lang.current()));

  toggle(): void {
    this.open.update(open => !open);
  }

  /** Closes the window; `focusButton` hands the focus back to the button. */
  close(focusButton = false): void {
    if (!this.open()) return;
    this.open.set(false);
    if (focusButton) this.button()?.nativeElement.focus();
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.close(true);
  }

  /**
   * The focus moving to the page, by Tab, Shift+Tab or a click on a control, closes the window
   * (as the header menu does). Leaving for the browser's own bars sends no event: the window
   * stays until the focus comes back to the page or Escape is pressed.
   */
  @HostListener('document:focusin', ['$event'])
  onFocusIn(event: FocusEvent): void {
    const target = event.target;
    if (target instanceof Node && !this.host.nativeElement.contains(target)) this.close();
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target;
    if (target instanceof Node && !this.host.nativeElement.contains(target)) this.close();
  }
}
