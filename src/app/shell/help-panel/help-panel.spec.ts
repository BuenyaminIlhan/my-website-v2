import { describe, it, expect, beforeEach } from 'vitest';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed, ComponentFixture, DeferBlockBehavior, DeferBlockState } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { HelpPanel } from './help-panel';
import { HELP_PANEL } from './help-panel.token';
import { LangService } from '../../services/lang.service';
import { WhatsappService } from '../../services/whatsapp.service';
import { Lang } from '../../i18n/translations';
import { newHomePath } from '../../i18n/new-home';
import { helpPanelDe } from '../../i18n/sections/help-panel.de';
import { helpPanelEn } from '../../i18n/sections/help-panel.en';
import { helpPanelButtonDe } from '../../i18n/sections/help-panel-button.de';
import { helpPanelButtonEn } from '../../i18n/sections/help-panel-button.en';
import { host } from '../../../testing/fixture';

@Component({ selector: 'app-dummy-page', template: '', changeDetection: ChangeDetectionStrategy.OnPush })
class DummyPage {}

/** The specs are typed without @types/node; the source files are read through Node's own module. */
interface NodeBuiltins {
  getBuiltinModule(id: 'node:fs'): { readFileSync(path: string, encoding: 'utf8'): string };
}
const fs = (globalThis as unknown as { process: NodeBuiltins }).process.getBuiltinModule('node:fs');

describe('HelpPanel', () => {
  let fixture: ComponentFixture<HelpPanel>;

  const el = () => host(fixture);
  const fab = () => el().querySelector<HTMLButtonElement>('.hp-fab') as HTMLButtonElement;
  const windowEl = () => el().querySelector<HTMLElement>('#help-panel') as HTMLElement;
  const title = () => el().querySelector<HTMLElement>('#help-panel-title');
  const items = () => Array.from(el().querySelectorAll<HTMLDetailsElement>('details.hp__item'));
  const link = (text: string) =>
    Array.from(el().querySelectorAll<HTMLAnchorElement>('.hp__ways a')).find(a => a.textContent?.includes(text));

  async function settle() {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  async function create(lang: Lang) {
    /* The window is a deferred block: its chunk is resolved before the component is made. */
    await TestBed.compileComponents();
    TestBed.inject(LangService).applyRoute(lang, 'home');
    fixture = TestBed.createComponent(HelpPanel);
    await settle();
  }

  async function openWindow() {
    fab().click();
    await settle();
  }

  const pressEscape = () => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HelpPanel],
      providers: [provideRouter([{ path: '**', component: DummyPage }])],
    });
  });

  describe('German', () => {
    beforeEach(() => create('de'));

    it('ships closed: the button says what it is, the window is hidden and holds nothing yet', () => {
      expect(fab().textContent?.trim()).toBe('Fragen?');
      expect(fab().getAttribute('aria-expanded')).toBe('false');
      expect(fab().getAttribute('aria-controls')).toBe('help-panel');
      expect(windowEl().hidden).toBe(true);
      expect(title()).toBeNull();
    });

    it('opens on a press: label turns to "Schließen", the window shows, the focus sits on the title', async () => {
      await openWindow();

      expect(fab().getAttribute('aria-expanded')).toBe('true');
      expect(fab().textContent?.trim()).toBe('Schließen');
      expect(windowEl().hidden).toBe(false);
      expect(title()?.textContent).toContain('Fragen an softlyx');
      expect(document.activeElement).toBe(title());
    });

    it('closes on a second press of the button', async () => {
      await openWindow();
      fab().click();
      await settle();

      expect(fab().getAttribute('aria-expanded')).toBe('false');
      expect(windowEl().hidden).toBe(true);
    });

    it('shows the three questions closed, with the answers of the home page texts', async () => {
      await openWindow();

      expect(items().map(d => d.open)).toEqual([false, false, false]);
      expect(items().map(d => d.querySelector('summary')?.textContent?.trim())).toEqual(
        helpPanelDe.items.map(i => i.question),
      );
      expect(items().map(d => d.querySelector('.hp__a')?.textContent?.trim())).toEqual(
        helpPanelDe.items.map(i => i.answer),
      );
    });

    it('keeps the head fixed and scrolls only the body, which is no extra Tab stop', async () => {
      await openWindow();
      const body = el().querySelector('.hp__body') as HTMLElement;

      expect(body.getAttribute('tabindex')).toBe('-1');
      expect(body.parentElement?.classList.contains('hp')).toBe(true);
      expect(el().querySelector('.hp__head')?.parentElement).toBe(body.parentElement);
    });

    it('says in the window that no AI answers here yet, and why the window is there', async () => {
      await openWindow();

      expect(el().querySelector('.hp__foot')?.textContent).toBe(helpPanelDe.foot);
      expect(el().querySelector('.hp__hint')?.textContent).toContain(helpPanelDe.hint);
    });

    it('closes on Escape and gives the focus back to the button', async () => {
      await openWindow();
      pressEscape();
      await settle();

      expect(fab().getAttribute('aria-expanded')).toBe('false');
      expect(document.activeElement).toBe(fab());
    });

    it('leaves the focus alone when Escape is pressed with the window closed', () => {
      const other = document.createElement('a');
      other.href = '/x';
      document.body.appendChild(other);
      try {
        other.focus();
        pressEscape();
        expect(document.activeElement).toBe(other);
      } finally {
        other.remove();
      }
    });

    it('closes on the close button and gives the focus back to the button', async () => {
      await openWindow();
      (el().querySelector('.hp__close') as HTMLButtonElement).click();
      await settle();

      expect(windowEl().hidden).toBe(true);
      expect(document.activeElement).toBe(fab());
    });

    it('closes when the focus moves on to the page, and only while it moves within button and window', async () => {
      const outside = document.createElement('a');
      outside.href = '/x';
      document.body.appendChild(outside);
      try {
        await openWindow();
        const summaries = items().map(d => d.querySelector('summary') as HTMLElement);

        summaries[0].focus();
        summaries[1].focus();
        fab().focus();
        (el().querySelector('.hp__close') as HTMLElement).focus();
        await settle();
        expect(fab().getAttribute('aria-expanded')).toBe('true');

        outside.focus();
        await settle();
        expect(fab().getAttribute('aria-expanded')).toBe('false');
        expect(document.activeElement).toBe(outside);
      } finally {
        outside.remove();
      }
    });

    it('closes on a click outside, not on a click inside', async () => {
      await openWindow();
      items()[0].querySelector('summary')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      title()?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      await settle();
      expect(fab().getAttribute('aria-expanded')).toBe('true');

      document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      await settle();
      expect(fab().getAttribute('aria-expanded')).toBe('false');
    });

    it('offers WhatsApp with the very link of the floating button', async () => {
      await openWindow();
      const wa = link('WhatsApp');

      expect(wa?.textContent?.trim()).toBe('Per WhatsApp schreiben');
      expect(wa?.getAttribute('href')).toBe(TestBed.inject(WhatsappService).href());
      expect(wa?.getAttribute('target')).toBe('_blank');
      expect(wa?.getAttribute('rel')).toContain('noopener');
    });

    it('offers the enquiry as a jump to the contact form of the home page, and closes the window with it', async () => {
      await openWindow();
      const request = link('Anfrage schreiben') as HTMLAnchorElement;

      expect(request.getAttribute('href')).toBe(`${newHomePath('de')}#kontakt`);
      request.addEventListener('click', e => e.preventDefault());
      request.click();
      await settle();

      expect(windowEl().hidden).toBe(true);
    });

    it('opens afresh: the questions start closed again and the focus is on the title', async () => {
      await openWindow();
      items()[0].open = true;
      fab().click();
      await settle();
      await openWindow();

      expect(items().map(d => d.open)).toEqual([false, false, false]);
      expect(document.activeElement).toBe(title());
    });
  });

  describe('English', () => {
    beforeEach(() => create('en'));

    it('speaks English on the button, in the window and in the links', async () => {
      expect(fab().textContent?.trim()).toBe('Questions?');
      await openWindow();

      expect(fab().textContent?.trim()).toBe('Close');
      expect(title()?.textContent).toContain('Questions for softlyx');
      expect(items().map(d => d.querySelector('summary')?.textContent?.trim())).toEqual(
        helpPanelEn.items.map(i => i.question),
      );
      expect(link('Chat on WhatsApp')).toBeTruthy();
      expect(link('Send an enquiry')?.getAttribute('href')).toBe(`${newHomePath('en')}#kontakt`);
      expect(el().querySelector('.hp__foot')?.textContent).toBe(helpPanelEn.foot);
    });
  });

  describe('when the window cannot be loaded', () => {
    beforeEach(() => TestBed.configureTestingModule({ deferBlockBehavior: DeferBlockBehavior.Manual }));

    async function openAndFail() {
      fab().click();
      fixture.detectChanges();
      const [block] = await fixture.getDeferBlocks();
      await block.render(DeferBlockState.Error);
      fixture.detectChanges();
    }

    it('draws nothing while the window is still loading', async () => {
      await create('de');
      fab().click();
      fixture.detectChanges();

      expect(windowEl().hidden).toBe(false);
      expect(windowEl().children).toHaveLength(0);
      expect(el().querySelector('.hp')).toBeNull();
    });

    it('says so in a framed message with the way to the contact form, in German', async () => {
      await create('de');
      await openAndFail();

      const error = el().querySelector('.hp-error') as HTMLElement;
      expect(error.textContent).toContain(helpPanelButtonDe.loadError);
      const request = error.querySelector('a') as HTMLAnchorElement;
      expect(request.textContent?.trim()).toBe('Anfrage schreiben');
      expect(request.getAttribute('href')).toBe(`${newHomePath('de')}#kontakt`);
    });

    it('says so in English, and the link closes the message', async () => {
      await create('en');
      await openAndFail();

      const error = el().querySelector('.hp-error') as HTMLElement;
      expect(error.textContent).toContain(helpPanelButtonEn.loadError);
      const request = error.querySelector('a') as HTMLAnchorElement;
      expect(request.getAttribute('href')).toBe(`${newHomePath('en')}#kontakt`);
      request.addEventListener('click', e => e.preventDefault());
      request.click();
      await settle();

      expect(windowEl().hidden).toBe(true);
    });
  });

  describe('switched off', () => {
    it('renders nothing at all', async () => {
      TestBed.overrideProvider(HELP_PANEL, { useValue: false });
      await create('de');

      expect(el().querySelector('button')).toBeNull();
      expect(el().querySelector('#help-panel')).toBeNull();
      expect(el().children).toHaveLength(0);
    });
  });

  describe('sources', () => {
    it.each([
      'src/app/shell/help-panel/help-panel.ts',
      'src/app/shell/help-panel/help-panel-content.ts',
    ])('%s does not use NgZone (the app runs without zone.js)', file => {
      expect(fs.readFileSync(file, 'utf8')).not.toContain('NgZone');
    });
  });
});
