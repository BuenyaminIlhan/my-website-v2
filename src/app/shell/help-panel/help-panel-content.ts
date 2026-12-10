import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  output,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { LangService } from '../../services/lang.service';
import { WhatsappService } from '../../services/whatsapp.service';
import { sectionText } from '../../i18n/sections/section-text';
import { helpPanelDe } from '../../i18n/sections/help-panel.de';
import { helpPanelEn } from '../../i18n/sections/help-panel.en';
import { newHomePath } from '../../i18n/new-home';

/**
 * What the help window shows: title, one honest line, three questions as native
 * details elements, two ways to reach the office, and the sentence that no AI answers
 * here yet. Loaded on the first opening only (@defer in HelpPanel) and created anew
 * on every opening, so the focus lands on the title each time and the questions
 * start closed.
 *
 * The WhatsApp link is the one of the floating button (WhatsappService); the contact
 * link goes to the form on the home page like the header's entry.
 */
@Component({
  selector: 'app-help-panel-content',
  imports: [RouterLink],
  templateUrl: './help-panel-content.html',
  styleUrl: './help-panel-content.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HelpPanelContent {
  private readonly lang = inject(LangService);
  private readonly whatsapp = inject(WhatsappService);
  private readonly title = viewChild.required<ElementRef<HTMLElement>>('title');

  readonly text = sectionText({ de: helpPanelDe, en: helpPanelEn });
  readonly whatsappAvailable = this.whatsapp.available;
  readonly whatsappHref = this.whatsapp.href;
  /** The label of the floating WhatsApp button, so the two never differ. */
  readonly whatsappLabel = computed(() => this.lang.t().whatsapp.aria);
  readonly homePath = computed(() => newHomePath(this.lang.current()));

  /** The window asks to be closed; true when the focus should go back to the button. */
  readonly dismiss = output<boolean>();

  constructor() {
    afterNextRender(() => this.title().nativeElement.focus({ preventScroll: true }));
  }
}
