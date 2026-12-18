import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  HostListener,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';
import { DOCUMENT, Location, NgTemplateOutlet } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter } from 'rxjs';
import { LangService } from '../../services/lang.service';
import { sectionText } from '../../i18n/sections/section-text';
import { shellDe } from '../../i18n/sections/shell.de';
import { shellEn } from '../../i18n/sections/shell.en';
import { shellTr } from '../../i18n/sections/shell.tr';
import { pagePathFor } from '../../i18n/route-map';
import { newHomePath } from '../../i18n/new-home';
import { focusMainContent, pathOnly } from '../page-focus';

/** The bar turns compact after this many pixels of scrolling (as in the prototype). */
const COMPACT_AFTER_PX = 24;

/**
 * Header of every page: fixed bar, wordmark, menu, contact button, language
 * switch. The menu links to the sections of the home page (see i18n/new-home.ts)
 * by fragment; the skip link and the language switch stay on the page on screen.
 */
@Component({
  selector: 'app-site-header',
  imports: [NgTemplateOutlet, RouterLink],
  templateUrl: './site-header.html',
  styleUrl: './site-header.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SiteHeader {
  private readonly lang = inject(LangService);
  private readonly router = inject(Router);
  private readonly doc = inject(DOCUMENT);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);

  readonly text = sectionText({ de: shellDe, en: shellEn, tr: shellTr });
  readonly menuOpen = signal(false);
  readonly compact = signal(false);

  readonly homePath = computed(() => newHomePath(this.lang.current()));

  /** The guide exists in German only; the entry shows wherever the route map has the page. */
  readonly guidePath = computed(() => pagePathFor('blog', this.lang.current()));

  /** One link per language to the same page in that language (its home page where the page does not exist). */
  readonly languages = computed(() =>
    this.lang.locales.map(code => ({
      code,
      path: this.lang.pathIn(code),
      current: code === this.lang.current(),
    })),
  );

  /**
   * Path of the page on screen, without query or fragment: the skip link stays on it.
   * Read from the location before any guard has run, so server and browser write the
   * same link; navigation keeps it current.
   */
  readonly currentPath = signal(pathOnly(inject(Location).path()));

  constructor() {
    this.router.events
      .pipe(filter(e => e instanceof NavigationEnd), takeUntilDestroyed())
      .subscribe(e => {
        this.menuOpen.set(false);
        this.currentPath.set(pathOnly(e.urlAfterRedirects));
      });

    // Browser only: afterNextRender never runs on the server.
    afterNextRender(() => this.watchScroll());
  }

  private watchScroll(): void {
    const win = this.doc.defaultView;
    if (!win) return;
    const update = () => this.compact.set(win.scrollY > COMPACT_AFTER_PX);
    win.addEventListener('scroll', update, { passive: true });
    this.destroyRef.onDestroy(() => win.removeEventListener('scroll', update));
    update();
  }

  toggleMenu(): void {
    this.menuOpen.update(open => !open);
  }

  /**
   * The focus leaving the header for the page closes an open menu: Tab past its
   * last entry, Shift+Tab past the wordmark. Otherwise the panel stayed open over
   * the page while the focus was in it. Without a new target (the window lost the
   * focus, a click on no control) the menu stays as it is.
   */
  @HostListener('focusout', ['$event'])
  onFocusOut(event: FocusEvent): void {
    if (!this.menuOpen()) return;
    const next = event.relatedTarget;
    const bar = this.host.nativeElement.querySelector('.hdr');
    if (next instanceof Node && !bar?.contains(next)) this.menuOpen.set(false);
  }

  /** Escape closes an open menu and hands the focus back to the button. */
  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (!this.menuOpen()) return;
    this.menuOpen.set(false);
    this.host.nativeElement.querySelector<HTMLButtonElement>('.menu-btn')?.focus();
  }

  /**
   * Choosing an entry closes the menu. The scrolling is the router's: it also scrolls to
   * the anchor when the link points at the address already shown (a skipped navigation),
   * with the right offset, so nothing is scrolled by hand here.
   */
  onLink(): void {
    this.menuOpen.set(false);
  }

  /** The skip link moves the focus into the content, which the router does not do. */
  onSkip(): void {
    focusMainContent(this.doc);
  }
}
