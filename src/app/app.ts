import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Location } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { Header } from './header/header';
import { Footer } from './footer/footer';
import { SiteFooter } from './shell/site-footer/site-footer';
import { WhatsappButton } from './whatsapp-button/whatsapp-button';
import { SiteHeader } from './shell/site-header/site-header';
import { isNewHomeUrl } from './i18n/new-home';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, SiteHeader, Footer, SiteFooter, WhatsappButton],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  private readonly router = inject(Router);

  /**
   * The address, known before any route guard has run: the location is the request
   * URL on the server and window.location in the browser, so the first render picks
   * the same header in both and hydration finds what the server wrote. Client-side
   * navigation then keeps it current.
   */
  private readonly url = signal(inject(Location).path());

  /** The new header and footer show on the new home page only; every other page keeps the current ones. */
  readonly newShell = computed(() => isNewHomeUrl(this.url()));

  constructor() {
    this.router.events
      .pipe(filter(e => e instanceof NavigationEnd), takeUntilDestroyed())
      .subscribe(e => this.url.set(e.urlAfterRedirects));
  }
}
