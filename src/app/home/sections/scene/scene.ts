import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Reveal } from '../../../motion/reveal/reveal';
import { sectionText } from '../../../i18n/sections/section-text';
import { sceneDe } from '../../../i18n/sections/scene.de';
import { sceneTr } from '../../../i18n/sections/scene.tr';
import { LangService } from '../../../services/lang.service';
import { SceneStage } from './scene-stage';
import { LAST_STEP, SceneStepNumber } from './scene.timeline';

/**
 * Section 03 of the new home page (switch features.scene): the scene "from paper chaos to
 * one place". The shell is small and always there: heading, the five step texts as a numbered
 * list, and while the stage is not loaded a placeholder of the same height that shows the
 * result (step 5). That is what is prerendered, so the page reads completely without
 * JavaScript. The stage itself is loaded when the placeholder comes near the view.
 */
@Component({
  selector: 'app-home-scene',
  imports: [Reveal, RouterLink, SceneStage],
  templateUrl: './scene.html',
  styleUrl: './scene.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeScene {
  protected readonly lang = inject(LangService);
  readonly text = sectionText({ de: sceneDe, en: sceneDe, tr: sceneTr });
  /** The step the stage shows, so the list can mark it; the result until the stage runs. */
  readonly current = signal<SceneStepNumber>(LAST_STEP);
}
