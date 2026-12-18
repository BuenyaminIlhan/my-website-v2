import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LangService } from '../../../services/lang.service';
import { Reveal } from '../../../motion/reveal/reveal';
import { HomeVoiceNote } from '../voice-note/voice-note';
import { REDUCED_MOTION } from '../../../motion/reduced-motion';
import { sectionText } from '../../../i18n/sections/section-text';
import { solutionsDe } from '../../../i18n/sections/solutions.de';
import { solutionsEn } from '../../../i18n/sections/solutions.en';
import { solutionsTr } from '../../../i18n/sections/solutions.tr';

const CARD_SELECTOR = '.card';

/**
 * The three solution cards, followed by the voice note example. A card whose solution
 * has its own page links to it at the bottom. On devices with a mouse a soft light follows the pointer
 * inside a card: the pointer position goes to the card as --mx and --my, at most once
 * per frame. Touch devices and visitors with reduced motion get no light.
 */
@Component({
  selector: 'app-home-solutions',
  imports: [RouterLink, Reveal, HomeVoiceNote],
  templateUrl: './solutions.html',
  styleUrl: './solutions.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeSolutions {
  readonly text = sectionText({ de: solutionsDe, en: solutionsEn, tr: solutionsTr });
  protected readonly lang = inject(LangService);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly doc = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly prefersReducedMotion = inject(REDUCED_MOTION);
  private frame = 0;
  private pending: { card: HTMLElement; x: number; y: number } | null = null;

  constructor() {
    // Browser only: afterNextRender never runs on the server.
    afterNextRender(() => this.listen());
  }

  private listen(): void {
    const view = this.doc.defaultView;
    if (typeof view?.matchMedia !== 'function' || !view.matchMedia('(hover: hover)').matches) return;
    const onMove = (event: PointerEvent): void => this.follow(event, view);
    this.host.addEventListener('pointermove', onMove);
    this.destroyRef.onDestroy(() => {
      this.host.removeEventListener('pointermove', onMove);
      if (this.frame) view.cancelAnimationFrame(this.frame);
      this.frame = 0;
      this.pending = null;
    });
  }

  private follow(event: PointerEvent, view: Window): void {
    if (event.pointerType !== 'mouse' || this.prefersReducedMotion()) return;
    const card = (event.target as Element).closest<HTMLElement>(CARD_SELECTOR);
    if (!card) return;
    const box = card.getBoundingClientRect();
    this.pending = { card, x: event.clientX - box.left, y: event.clientY - box.top };
    if (this.frame) return;
    this.frame = view.requestAnimationFrame(() => {
      this.frame = 0;
      const next = this.pending;
      this.pending = null;
      if (!next) return;
      next.card.style.setProperty('--mx', `${next.x}px`);
      next.card.style.setProperty('--my', `${next.y}px`);
    });
  }
}
