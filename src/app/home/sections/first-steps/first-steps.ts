import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  viewChild,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LangService } from '../../../services/lang.service';
import { Reveal } from '../../../motion/reveal/reveal';
import { RevealObserver } from '../../../motion/reveal/reveal-observer';
import { REDUCED_MOTION } from '../../../motion/reduced-motion';
import { sectionText } from '../../../i18n/sections/section-text';
import { firstStepsDe } from '../../../i18n/sections/first-steps.de';
import { firstStepsEn, type FirstStep } from '../../../i18n/sections/first-steps.en';
import { firstStepsTr } from '../../../i18n/sections/first-steps.tr';
import { firstCallDe } from '../../../i18n/sections/first-call.de';
import { afterFirstCall, firstCallEn, firstCallStep } from '../../../i18n/sections/first-call.en';
import { firstCallTr } from '../../../i18n/sections/first-call.tr';

/** Set by script while the list waits below the fold; removing it starts the drawing. */
export const STEPS_PENDING_CLASS = 'steps--pending';

/**
 * The four first steps, the same way every sub-page shows: the free first call (title
 * and sub line shared with the sub-pages, the text the home page's own), then the
 * digital check, one thing at a fixed price and running it, numbered 01 to 04 through
 * the helpers the sub-pages use. A step with a page of its own (the digital check)
 * links to it under its text. When the list scrolls into view the line draws itself and
 * the dots light up one after the other; the stagger lives in the stylesheet. The
 * server, visitors with reduced motion and browsers without IntersectionObserver
 * get the finished state: the class is never set there.
 */
@Component({
  selector: 'app-home-first-steps',
  imports: [RouterLink, Reveal],
  templateUrl: './first-steps.html',
  styleUrl: './first-steps.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeFirstSteps {
  readonly text = sectionText({ de: firstStepsDe, en: firstStepsEn, tr: firstStepsTr });
  private readonly call = sectionText({ de: firstCallDe, en: firstCallEn, tr: firstCallTr });
  readonly steps = computed((): FirstStep[] => [
    firstCallStep(this.call(), this.text().firstCallBody),
    ...afterFirstCall(this.text().steps),
  ]);
  protected readonly lang = inject(LangService);

  private readonly list = viewChild.required<ElementRef<HTMLOListElement>>('list');
  private readonly doc = inject(DOCUMENT);
  private readonly observer = inject(RevealObserver);
  private readonly prefersReducedMotion = inject(REDUCED_MOTION);

  constructor() {
    // Browser only: afterNextRender never runs on the server.
    afterNextRender(() => this.setUp());
    const destroyRef = inject(DestroyRef);
    destroyRef.onDestroy(() => this.observer.unobserve(this.list().nativeElement));
  }

  private setUp(): void {
    const list = this.list().nativeElement;
    if (this.prefersReducedMotion() || !this.observer.supported) return;
    const viewportHeight = this.doc.defaultView?.innerHeight ?? 0;
    // Already in view (or above it): nothing to wait for, the finished state stays.
    if (list.getBoundingClientRect().top < viewportHeight) return;
    list.classList.add(STEPS_PENDING_CLASS);
    this.observer.observe(list, () => list.classList.remove(STEPS_PENDING_CLASS));
  }
}
