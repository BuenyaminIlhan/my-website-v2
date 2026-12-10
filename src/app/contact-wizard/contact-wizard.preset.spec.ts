import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Location } from '@angular/common';
import { provideLocationMocks } from '@angular/common/testing';
import { By } from '@angular/platform-browser';
import { NavigationEnd, Router, RouterLink, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { ContactWizard } from './contact-wizard';
import { PRESET_STATE_KEY, presetState, readPreset } from './form-preset';
import { LangService } from '../services/lang.service';
import { de } from '../i18n/de';
import { ProjectTypeKey } from '../i18n/translations';

/** The home page in short: a header button without a preselection, one with, the form. */
@Component({
  selector: 'app-form-host',
  imports: [RouterLink, ContactWizard],
  template: `
    <a id="header" routerLink="/" fragment="kontakt">Header</a>
    <a id="preset" routerLink="/" fragment="contact" [state]="check">Check</a>
    <app-contact-wizard />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class FormHost {
  readonly check = presetState('digitalCheck');
}

/** Another page: a button with a preselection and one without. */
@Component({
  selector: 'app-link-page',
  imports: [RouterLink],
  template: `
    <a id="preset" routerLink="/" fragment="contact" [state]="app">App</a>
    <a id="plain" routerLink="/" fragment="contact">Plain</a>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class LinkPage {
  readonly app = presetState('mobileApp');
}

const KNOWN: readonly ProjectTypeKey[] = de.wizard.types.map(t => t.key);

describe('ContactWizard preselection through the navigation state', () => {
  let harness: RouterTestingHarness;

  const page = (): HTMLElement => harness.routeNativeElement as HTMLElement;
  const wizard = (): ContactWizard =>
    harness.fixture.debugElement.query(By.directive(ContactWizard)).componentInstance as ContactWizard;
  const settle = async () => {
    await harness.fixture.whenStable();
    harness.detectChanges();
  };
  const click = async (id: string, init: MouseEventInit = {}) => {
    const link = page().querySelector<HTMLAnchorElement>('#' + id) as HTMLAnchorElement;
    // jsdom cannot follow a link itself; whatever the router leaves to the browser stops here.
    link.addEventListener('click', event => event.preventDefault());
    link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, button: 0, ...init }));
    await settle();
  };
  const historyStep = async (step: 'back' | 'forward') => {
    const location = TestBed.inject(Location);
    const arrived = new Promise<void>(resolve => {
      const sub = TestBed.inject(Router).events.subscribe(event => {
        if (event instanceof NavigationEnd) { sub.unsubscribe(); resolve(); }
      });
    });
    if (step === 'back') location.back(); else location.forward();
    await arrived;
    await settle();
  };

  beforeEach(async () => {
    vi.stubGlobal('fetch', vi.fn());
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: '', component: FormHost },
          { path: 'seite', component: LinkPage },
        ]),
        // A history of its own per test, with entries, state, Back and Forward; jsdom's
        // history keeps its entries across tests and does not traverse reliably.
        provideLocationMocks(),
      ],
    });
    TestBed.inject(LangService).applyRoute('de', 'home');
    // In an app the initial navigation sets this up; TestBed does not bootstrap one.
    TestBed.inject(Router).setUpLocationChangeListener();
    harness = await RouterTestingHarness.create('/seite');
  });

  afterEach(() => vi.unstubAllGlobals());

  it('shows the preselection of a button on another page', async () => {
    await click('preset');

    expect(page().querySelector('app-contact-wizard')).not.toBeNull();
    expect(wizard().projectType()).toBe('mobileApp');
  });

  it('takes the preselection of a button on the home page while the form already stands', async () => {
    await harness.navigateByUrl('/');
    const form = wizard();
    expect(form.projectType()).toBe('');

    await click('preset');

    // Same page, only a jump to the form: the form is the one that stood before.
    expect(wizard()).toBe(form);
    expect(form.projectType()).toBe('digitalCheck');
  });

  it('keeps the kind the visitor chose when a button without a preselection follows', async () => {
    await click('preset');
    expect(wizard().projectType()).toBe('mobileApp');

    wizard().selectType('website');
    await click('header');

    expect(wizard().projectType()).toBe('website');
  });

  it('brings back no earlier preselection through a button without one', async () => {
    await click('preset');
    expect(wizard().projectType()).toBe('mobileApp');
    await harness.navigateByUrl('/seite');

    await click('plain');

    expect(wizard().projectType()).toBe('');
  });

  it.each([
    ['Ctrl', { ctrlKey: true }],
    ['Cmd', { metaKey: true }],
    ['Shift', { shiftKey: true }],
    ['the middle button', { button: 1 }],
  ] as const)('leaves nothing behind after a click with %s', async (_, init) => {
    await click('preset', init);
    // The browser opens the link in a new tab; this tab stays where it was.
    expect(TestBed.inject(Router).url).toBe('/seite');

    await click('plain');

    expect(wizard().projectType()).toBe('');
  });

  it('keeps the kind the visitor chose when Back leads to an entry with a preselection', async () => {
    await click('preset'); // E1: the form with the preselection of this button
    expect(wizard().projectType()).toBe('mobileApp');
    wizard().selectType('website');
    expect(wizard().step()).toBe(2);
    await click('header'); // E2: same route, the form stays alive

    await historyStep('back');

    expect(TestBed.inject(Router).url).toBe('/#contact');
    expect(wizard().projectType()).toBe('website');
    expect(wizard().step()).toBe(2);
  });

  it('takes a preselection again once the form is started anew', async () => {
    await click('preset');
    wizard().selectType('website');
    await click('header');
    wizard().reset();

    await historyStep('back');

    expect(wizard().projectType()).toBe('mobileApp');
  });

  it('shows the preselection again on its history entry, and none on an entry without', async () => {
    const url = () => TestBed.inject(Router).url;
    await click('preset');
    await harness.navigateByUrl('/seite');
    await click('plain');
    expect(wizard().projectType()).toBe('');

    await historyStep('back');
    expect(url()).toBe('/seite');
    await historyStep('back');
    expect(url()).toBe('/#contact');
    expect(wizard().projectType()).toBe('mobileApp');

    await historyStep('forward');
    await historyStep('forward');
    expect(url()).toBe('/#contact');
    expect(wizard().projectType()).toBe('');
  });
});

describe('readPreset', () => {
  it('takes a kind of project the form offers', () => {
    expect(readPreset({ [PRESET_STATE_KEY]: 'assistant', navigationId: 3 }, KNOWN)).toBe('assistant');
  });

  it.each([
    ['no state', null],
    ['a string', 'assistant'],
    ['an unknown key', { [PRESET_STATE_KEY]: 'everything' }],
    ['an object instead of a key', { [PRESET_STATE_KEY]: { toString: (): string => 'assistant' } }],
    ['a key of the prototype', { [PRESET_STATE_KEY]: 'constructor' }],
    ['the router state alone', { navigationId: 2, ɵrouterPageId: 1 }],
  ])('drops %s', (_, state) => {
    expect(readPreset(state, KNOWN)).toBeNull();
  });
});
