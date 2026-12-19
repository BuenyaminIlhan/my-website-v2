import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SiteHeader } from './shell/site-header/site-header';
import { SiteFooter } from './shell/site-footer/site-footer';
import { WhatsappButton } from './whatsapp-button/whatsapp-button';
import { LangService } from './services/lang.service';
import { SCENE_PAGE_KEY } from './i18n/route-map';

/** The frame of every page: header, the routed page in main#main-content, footer. */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, SiteHeader, SiteFooter, WhatsappButton],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  private readonly lang = inject(LangService);
  /** The recording page of the scene has no header, footer or button: it is a camera stand, not a page. */
  readonly bare = computed(() => this.lang.pageKey() === SCENE_PAGE_KEY);
}
